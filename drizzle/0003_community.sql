CREATE TABLE "community_like" (
	"post_id" text NOT NULL,
	"typist_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "community_like_post_id_typist_id_pk" PRIMARY KEY("post_id","typist_id")
);
--> statement-breakpoint
CREATE TABLE "community_post" (
	"id" text PRIMARY KEY NOT NULL,
	"typist_id" text NOT NULL,
	"topic" text NOT NULL,
	"body" text NOT NULL,
	"score_id" text,
	"status" text DEFAULT 'visible' NOT NULL,
	"hidden_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_reply" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"typist_id" text NOT NULL,
	"body" text NOT NULL,
	"status" text DEFAULT 'visible' NOT NULL,
	"hidden_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_report" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text,
	"reply_id" text,
	"reporter_typist_id" text,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "community_report_one_target" CHECK (("community_report"."post_id" is not null)::int + ("community_report"."reply_id" is not null)::int = 1)
);
--> statement-breakpoint
ALTER TABLE "community_like" ADD CONSTRAINT "community_like_post_id_community_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."community_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_like" ADD CONSTRAINT "community_like_typist_id_typist_id_fk" FOREIGN KEY ("typist_id") REFERENCES "public"."typist"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_post" ADD CONSTRAINT "community_post_typist_id_typist_id_fk" FOREIGN KEY ("typist_id") REFERENCES "public"."typist"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_post" ADD CONSTRAINT "community_post_score_id_score_id_fk" FOREIGN KEY ("score_id") REFERENCES "public"."score"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_reply" ADD CONSTRAINT "community_reply_post_id_community_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."community_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_reply" ADD CONSTRAINT "community_reply_typist_id_typist_id_fk" FOREIGN KEY ("typist_id") REFERENCES "public"."typist"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_report" ADD CONSTRAINT "community_report_post_id_community_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."community_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_report" ADD CONSTRAINT "community_report_reply_id_community_reply_id_fk" FOREIGN KEY ("reply_id") REFERENCES "public"."community_reply"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "community_report" ADD CONSTRAINT "community_report_reporter_typist_id_typist_id_fk" FOREIGN KEY ("reporter_typist_id") REFERENCES "public"."typist"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "community_post_status_created_idx" ON "community_post" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "community_post_typist_idx" ON "community_post" USING btree ("typist_id");--> statement-breakpoint
CREATE INDEX "community_reply_post_idx" ON "community_reply" USING btree ("post_id","created_at");--> statement-breakpoint
CREATE INDEX "community_reply_typist_idx" ON "community_reply" USING btree ("typist_id");--> statement-breakpoint
CREATE UNIQUE INDEX "community_report_post_idx" ON "community_report" USING btree ("reporter_typist_id","post_id");--> statement-breakpoint
CREATE UNIQUE INDEX "community_report_reply_idx" ON "community_report" USING btree ("reporter_typist_id","reply_id");