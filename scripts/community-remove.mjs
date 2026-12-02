// Owner-only: takes ONE community post down by its id (for a legal or copyright request, where waiting for
// three member reports is not acceptable). It is not a page, not a role and not reachable from the site.
//
//   DATABASE_URL=<your database url> node --import ./scripts/register-ts.mjs scripts/community-remove.mjs <post id>
//
// The post is hidden for everyone (its text stays in the database; hide time is set). It prints only "hidden"
// or "not found". DATABASE_URL comes from your own environment: nothing secret is stored in this file.
const id = process.argv[2];
const url = process.env.DATABASE_URL;

if (!id || !/^[\w-]{1,64}$/.test(id)) {
  console.error('Usage: DATABASE_URL=... node --import ./scripts/register-ts.mjs scripts/community-remove.mjs <post id>');
  process.exit(2);
}
if (!url) {
  console.error('DATABASE_URL is not set. Set it in your own shell for this one command.');
  process.exit(2);
}

const { Pool } = await import('pg');
const { drizzle } = await import('drizzle-orm/node-postgres');
const schema = await import('../src/lib/db/schema.ts');
const { ownerRemove } = await import('../src/lib/community/store.ts');

const pool = new Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 10_000 });
try {
  console.log((await ownerRemove(drizzle(pool, { schema }), id)) ? 'hidden' : 'not found');
} catch (e) {
  console.error('failed: ' + (e instanceof Error ? e.message : 'unknown error'));
  process.exitCode = 1;
} finally {
  await pool.end();
}
