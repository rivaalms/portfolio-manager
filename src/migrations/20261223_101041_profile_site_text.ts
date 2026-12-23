import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "profile_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"detail" varchar NOT NULL
  );
  
  CREATE TABLE "profile_interview" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  ALTER TABLE "profile" ADD COLUMN "pitch" varchar;
  ALTER TABLE "profile" ADD COLUMN "statement" varchar;
  ALTER TABLE "profile" ADD COLUMN "photo_caption" varchar;
  ALTER TABLE "profile" ADD COLUMN "work_intro" varchar;
  ALTER TABLE "profile_services" ADD CONSTRAINT "profile_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."profile"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profile_interview" ADD CONSTRAINT "profile_interview_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."profile"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "profile_services_order_idx" ON "profile_services" USING btree ("_order");
  CREATE INDEX "profile_services_parent_id_idx" ON "profile_services" USING btree ("_parent_id");
  CREATE INDEX "profile_interview_order_idx" ON "profile_interview" USING btree ("_order");
  CREATE INDEX "profile_interview_parent_id_idx" ON "profile_interview" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "profile_services" CASCADE;
  DROP TABLE "profile_interview" CASCADE;
  ALTER TABLE "profile" DROP COLUMN "pitch";
  ALTER TABLE "profile" DROP COLUMN "statement";
  ALTER TABLE "profile" DROP COLUMN "photo_caption";
  ALTER TABLE "profile" DROP COLUMN "work_intro";`)
}
