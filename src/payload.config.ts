import path from 'path'
import { fileURLToPath } from 'url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Education } from './collections/Education'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Skills } from './collections/Skills'
import { Users } from './collections/Users'
import { WorkHistory } from './collections/WorkHistory'
import { Profile } from './globals/Profile'
import { mcp } from './mcp'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

function env(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} belum diisi di .env`)
  return value
}

export default buildConfig({
  serverURL: env('SERVER_URL'),
  secret: env('PAYLOAD_SECRET'),
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
  },
  globals: [Profile],
  collections: [WorkHistory, Projects, Education, Skills, Media, Users],
  editor: lexicalEditor(),
  cors: '*',
  graphQL: { disable: true },
  db: postgresAdapter({
    pool: { connectionString: env('DATABASE_URL') },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Di produksi, migrasi yang belum jalan dijalanin otomatis waktu app nyala.
    prodMigrations: migrations,
  }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    mcp,
    s3Storage({
      collections: { media: true },
      bucket: env('S3_BUCKET'),
      config: {
        endpoint: env('S3_ENDPOINT'),
        region: env('S3_REGION'),
        credentials: {
          accessKeyId: env('S3_ACCESS_KEY_ID'),
          secretAccessKey: env('S3_SECRET_ACCESS_KEY'),
        },
        forcePathStyle: true,
      },
    }),
  ],
})
