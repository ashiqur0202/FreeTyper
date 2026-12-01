CREATE TABLE "typing_session" (
	"user_id" text NOT NULL,
	"id" text NOT NULL,
	"date" bigint NOT NULL,
	"wpm" real NOT NULL,
	"accuracy" real NOT NULL,
	"correct_chars" integer NOT NULL,
	"incorrect_chars" integer NOT NULL,
	"total_chars" integer NOT NULL,
	"duration" real NOT NULL,
	"mode" text NOT NULL,
	"mode_detail" text,
	"run" jsonb,
	CONSTRAINT "typing_session_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
ALTER TABLE "typing_session" ADD CONSTRAINT "typing_session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "typing_session_user_date_idx" ON "typing_session" USING btree ("user_id","date");--> statement-breakpoint
-- One-time copy of the sessions every account already holds in user_progress.data into the new table.
-- The JSON was cleaned when it was saved, so every field is present and numeric; ON CONFLICT makes it safe to repeat.
INSERT INTO "typing_session" ("user_id", "id", "date", "wpm", "accuracy", "correct_chars", "incorrect_chars", "total_chars", "duration", "mode", "mode_detail", "run")
SELECT up."user_id",
       s->>'id',
       (s->>'date')::numeric::bigint,
       (s->>'wpm')::real,
       (s->>'accuracy')::real,
       (s->>'correctChars')::numeric::integer,
       (s->>'incorrectChars')::numeric::integer,
       (s->>'totalChars')::numeric::integer,
       (s->>'duration')::real,
       s->>'mode',
       s->>'modeDetail',
       NULLIF(s->'run', 'null'::jsonb)
FROM "user_progress" up,
     jsonb_array_elements(CASE WHEN jsonb_typeof(up."data"->'progress'->'sessions') = 'array' THEN up."data"->'progress'->'sessions' ELSE '[]'::jsonb END) AS s
WHERE s->>'id' IS NOT NULL AND s->>'mode' IS NOT NULL AND s->>'date' IS NOT NULL
ON CONFLICT DO NOTHING;
