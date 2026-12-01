import { and, count, eq, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { typingSession, userProgress } from '@/lib/db/schema';
import type * as schema from '@/lib/db/schema';
import { emptySyncData, LIMITS, mergeSyncData, parseSyncData, summarize, SYNC_SCHEMA_VERSION, type SyncData } from './merge';
import type { TypingSession } from '@/components/skills/typing/types';

/** Any Postgres handle from drizzle: the app's pool, or an in-memory one in tests. */
export type SyncDb = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface Saved {
  data: SyncData;
  /** Goes up by one each time the stored data actually changes. */
  version: number;
}

const readRow = (row: { data: unknown } | undefined): SyncData => (row ? (parseSyncData(row.data) ?? emptySyncData()) : emptySyncData());

export async function loadProgress(db: SyncDb, userId: string): Promise<Saved> {
  const [row] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  return { data: readRow(row), version: row?.version ?? 0 };
}

/** Removes everything saved for this account (the account itself stays). Used by the reset buttons. */
export async function deleteProgress(db: SyncDb, userId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.delete(typingSession).where(eq(typingSession.userId, userId));
    await tx.delete(userProgress).where(eq(userProgress.userId, userId));
  });
}

type Tx = Parameters<Parameters<SyncDb['transaction']>[0]>[0];

/**
 * Saves every run a device sent into the history table, however old. A run already there is left as it is,
 * except that a copy with its curves fills in a row that has none. Then only the newest runs keep their curves.
 * Saving the same runs again changes nothing.
 */
async function storeSessions(tx: Tx, userId: string, sessions: TypingSession[]): Promise<void> {
  if (sessions.length === 0) return;
  const rows = sessions.map((s) => ({
    userId,
    id: s.id,
    date: Math.round(s.date),
    wpm: s.wpm,
    accuracy: s.accuracy,
    correctChars: s.correctChars,
    incorrectChars: s.incorrectChars,
    totalChars: s.totalChars,
    duration: s.duration,
    mode: s.mode,
    modeDetail: s.modeDetail ?? null,
    run: s.run ?? null,
  }));
  // Chunks keep each statement far below the database's limit on parameters.
  for (let i = 0; i < rows.length; i += 1000) {
    await tx
      .insert(typingSession)
      .values(rows.slice(i, i + 1000))
      .onConflictDoUpdate({
        target: [typingSession.userId, typingSession.id],
        set: { run: sql`excluded.run` },
        setWhere: sql`${typingSession.run} is null and excluded.run is not null`,
      });
  }
  if (sessions.some((s) => s.run)) {
    await tx.execute(sql`
      update typing_session set run = null
      where user_id = ${userId} and run is not null
        and (user_id, id) not in (select user_id, id from typing_session where user_id = ${userId} order by date desc, id desc limit ${LIMITS.storedCurves})`);
  }
}

/**
 * Adds what a device sends to what the account already holds, and returns the
 * result. The device never overwrites the account: both are merged, inside one
 * transaction that locks the row, so two devices saving at the same moment both
 * keep their changes. Saving the same thing twice changes nothing.
 */
export async function saveMerged(db: SyncDb, userId: string, incoming: SyncData): Promise<Saved> {
  return db.transaction(async (tx) => {
    // The row is created once, empty, so there is always one to lock.
    await tx.insert(userProgress).values({ userId, data: emptySyncData(), schemaVersion: SYNC_SCHEMA_VERSION }).onConflictDoNothing();
    const [row] = await tx.select().from(userProgress).where(eq(userProgress.userId, userId)).for('update');
    const stored = readRow(row);
    // The whole history goes into its own table first; the saved JSON below only keeps the newest window.
    await storeSessions(tx, userId, incoming.progress?.sessions ?? []);
    const [{ n: speedTests }] = await tx
      .select({ n: count() })
      .from(typingSession)
      .where(and(eq(typingSession.userId, userId), eq(typingSession.mode, 'speed-test')));
    const merged = mergeSyncData(stored, incoming);
    if (JSON.stringify(merged) === JSON.stringify(stored) && row.version > 0 && row.totalTests === speedTests) return { data: stored, version: row.version };
    const s = summarize(merged);
    const version = row.version + 1;
    await tx
      .update(userProgress)
      .set({
        data: merged,
        schemaVersion: SYNC_SCHEMA_VERSION,
        bestWpm: s.bestWpm,
        // Every speed test ever saved, not just the ones still in the window.
        totalTests: speedTests,
        lessonsCompleted: s.lessonsCompleted,
        currentLesson: s.currentLesson,
        dailyStreak: s.dailyStreak,
        lastActiveDate: s.lastActiveDate,
        version,
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, userId));
    return { data: merged, version };
  });
}
