import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "education_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_education_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "work_history_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "_work_history_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "education_rels" ADD CONSTRAINT "education_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_rels" ADD CONSTRAINT "education_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_rels" ADD CONSTRAINT "_education_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_education_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_rels" ADD CONSTRAINT "_education_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "education_rels_order_idx" ON "education_rels" USING btree ("order");
  CREATE INDEX "education_rels_parent_idx" ON "education_rels" USING btree ("parent_id");
  CREATE INDEX "education_rels_path_idx" ON "education_rels" USING btree ("path");
  CREATE INDEX "education_rels_media_id_idx" ON "education_rels" USING btree ("media_id");
  CREATE INDEX "_education_v_rels_order_idx" ON "_education_v_rels" USING btree ("order");
  CREATE INDEX "_education_v_rels_parent_idx" ON "_education_v_rels" USING btree ("parent_id");
  CREATE INDEX "_education_v_rels_path_idx" ON "_education_v_rels" USING btree ("path");
  CREATE INDEX "_education_v_rels_media_id_idx" ON "_education_v_rels" USING btree ("media_id");
  ALTER TABLE "work_history_rels" ADD CONSTRAINT "work_history_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_work_history_v_rels" ADD CONSTRAINT "_work_history_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "work_history_rels_media_id_idx" ON "work_history_rels" USING btree ("media_id");
  CREATE INDEX "_work_history_v_rels_media_id_idx" ON "_work_history_v_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "education_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_education_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "education_rels" CASCADE;
  DROP TABLE "_education_v_rels" CASCADE;
  ALTER TABLE "work_history_rels" DROP CONSTRAINT "work_history_rels_media_fk";
  
  ALTER TABLE "_work_history_v_rels" DROP CONSTRAINT "_work_history_v_rels_media_fk";
  
  DROP INDEX "work_history_rels_media_id_idx";
  DROP INDEX "_work_history_v_rels_media_id_idx";
  ALTER TABLE "work_history_rels" DROP COLUMN "media_id";
  ALTER TABLE "_work_history_v_rels" DROP COLUMN "media_id";`)
}
