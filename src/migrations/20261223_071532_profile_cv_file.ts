import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "profile" ADD COLUMN "cv_file_id" integer;
  ALTER TABLE "profile" ADD CONSTRAINT "profile_cv_file_id_media_id_fk" FOREIGN KEY ("cv_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "profile_cv_file_idx" ON "profile" USING btree ("cv_file_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "profile" DROP CONSTRAINT "profile_cv_file_id_media_id_fk";
  
  DROP INDEX "profile_cv_file_idx";
  ALTER TABLE "profile" DROP COLUMN "cv_file_id";`)
}
