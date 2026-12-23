import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ADD COLUMN "short_name" varchar;
  ALTER TABLE "projects" ADD COLUMN "year" numeric;
  ALTER TABLE "projects" ADD COLUMN "result" varchar;
  ALTER TABLE "projects" ADD COLUMN "client" varchar;
  ALTER TABLE "projects" ADD COLUMN "role" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_short_name" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_year" numeric;
  ALTER TABLE "_projects_v" ADD COLUMN "version_result" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_client" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_role" varchar;
  ALTER TABLE "profile" ADD COLUMN "availability" varchar;
  ALTER TABLE "profile" ADD COLUMN "cv_url" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP COLUMN "short_name";
  ALTER TABLE "projects" DROP COLUMN "year";
  ALTER TABLE "projects" DROP COLUMN "result";
  ALTER TABLE "projects" DROP COLUMN "client";
  ALTER TABLE "projects" DROP COLUMN "role";
  ALTER TABLE "_projects_v" DROP COLUMN "version_short_name";
  ALTER TABLE "_projects_v" DROP COLUMN "version_year";
  ALTER TABLE "_projects_v" DROP COLUMN "version_result";
  ALTER TABLE "_projects_v" DROP COLUMN "version_client";
  ALTER TABLE "_projects_v" DROP COLUMN "version_role";
  ALTER TABLE "profile" DROP COLUMN "availability";
  ALTER TABLE "profile" DROP COLUMN "cv_url";`)
}
