import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "work_history_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer
  );
  
  CREATE TABLE "_work_history_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer
  );
  
  ALTER TABLE "projects" ADD COLUMN "work_history_id" integer;
  ALTER TABLE "projects_rels" ADD COLUMN "skills_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_work_history_id" integer;
  ALTER TABLE "_projects_v_rels" ADD COLUMN "skills_id" integer;
  ALTER TABLE "work_history_rels" ADD CONSTRAINT "work_history_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."work_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "work_history_rels" ADD CONSTRAINT "work_history_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_work_history_v_rels" ADD CONSTRAINT "_work_history_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_work_history_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_work_history_v_rels" ADD CONSTRAINT "_work_history_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "work_history_rels_order_idx" ON "work_history_rels" USING btree ("order");
  CREATE INDEX "work_history_rels_parent_idx" ON "work_history_rels" USING btree ("parent_id");
  CREATE INDEX "work_history_rels_path_idx" ON "work_history_rels" USING btree ("path");
  CREATE INDEX "work_history_rels_skills_id_idx" ON "work_history_rels" USING btree ("skills_id");
  CREATE INDEX "_work_history_v_rels_order_idx" ON "_work_history_v_rels" USING btree ("order");
  CREATE INDEX "_work_history_v_rels_parent_idx" ON "_work_history_v_rels" USING btree ("parent_id");
  CREATE INDEX "_work_history_v_rels_path_idx" ON "_work_history_v_rels" USING btree ("path");
  CREATE INDEX "_work_history_v_rels_skills_id_idx" ON "_work_history_v_rels" USING btree ("skills_id");
  ALTER TABLE "projects" ADD CONSTRAINT "projects_work_history_id_work_history_id_fk" FOREIGN KEY ("work_history_id") REFERENCES "public"."work_history"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_work_history_id_work_history_id_fk" FOREIGN KEY ("version_work_history_id") REFERENCES "public"."work_history"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_work_history_idx" ON "projects" USING btree ("work_history_id");
  CREATE INDEX "projects_rels_skills_id_idx" ON "projects_rels" USING btree ("skills_id");
  CREATE INDEX "_projects_v_version_version_work_history_idx" ON "_projects_v" USING btree ("version_work_history_id");
  CREATE INDEX "_projects_v_rels_skills_id_idx" ON "_projects_v_rels" USING btree ("skills_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "work_history_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_work_history_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "work_history_rels" CASCADE;
  DROP TABLE "_work_history_v_rels" CASCADE;
  ALTER TABLE "projects" DROP CONSTRAINT "projects_work_history_id_work_history_id_fk";
  
  ALTER TABLE "projects_rels" DROP CONSTRAINT "projects_rels_skills_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_work_history_id_work_history_id_fk";
  
  ALTER TABLE "_projects_v_rels" DROP CONSTRAINT "_projects_v_rels_skills_fk";
  
  DROP INDEX "projects_work_history_idx";
  DROP INDEX "projects_rels_skills_id_idx";
  DROP INDEX "_projects_v_version_version_work_history_idx";
  DROP INDEX "_projects_v_rels_skills_id_idx";
  ALTER TABLE "projects" DROP COLUMN "work_history_id";
  ALTER TABLE "projects_rels" DROP COLUMN "skills_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_work_history_id";
  ALTER TABLE "_projects_v_rels" DROP COLUMN "skills_id";`)
}
