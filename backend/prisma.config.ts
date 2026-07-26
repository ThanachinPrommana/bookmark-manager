import 'dotenv/config';
import { defineConfig } from 'prisma/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const dbUrl = process.env.DATABASE_URL ?? 'file:./dev.db';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: dbUrl,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    adapter: () => new PrismaBetterSqlite3({ url: dbUrl }) as any,
  } as any,
});
