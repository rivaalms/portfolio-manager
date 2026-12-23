import path from 'path'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

const env = loadEnv('', process.cwd(), '')
const database = new URL(env.DATABASE_URL)
database.pathname += '_test'

export default defineConfig({
  resolve: {
    alias: { '@payload-config': path.resolve('src/payload.config.ts') },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    // Semua file tes pakai database yang sama.
    fileParallelism: false,
    hookTimeout: 60_000,
    testTimeout: 20_000,
    env: {
      ...env,
      DATABASE_URL: database.href,
      S3_BUCKET: `${env.S3_BUCKET}-test`,
      // Aman: DATABASE_URL di atas selalu mengarah ke database *_test.
      PAYLOAD_DROP_DATABASE: 'true',
    },
  },
})
