import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  // Expose all Prisma model delegates (collection, etc.) via dynamic proxy
  [key: string]: any;

  private _client: any;

  constructor() {
    const dbUrl = process.env.DATABASE_URL ?? 'file:./dev.db';
    const adapter = new PrismaBetterSqlite3({ url: dbUrl });
    this._client = new PrismaClient({ adapter });

    // Proxy all property accesses to the underlying Prisma client
    return new Proxy(this, {
      get(target, prop) {
        if (prop in target) return (target as any)[prop];
        const val = (target._client as any)[prop];
        if (typeof val === 'function') return val.bind(target._client);
        return val;
      },
    });
  }

  async onModuleInit() {
    await this._client.$connect();
  }

  async onModuleDestroy() {
    await this._client.$disconnect();
  }

  // Expose collection delegate explicitly for type safety
  get collection() {
    return this._client.collection;
  }

  get $transaction() {
    return this._client.$transaction.bind(this._client);
  }
}
