/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
/**
 * Test PrismaService ที่สร้าง in-memory SQLite database
 * ใช้ better-sqlite3 โดยตรง (CJS) เพื่อหลีกเลี่ยง ESM issues ของ Prisma v7 generated client
 */

import Database from 'better-sqlite3';

export function createTestDatabase(): Database.Database {
  const db = new Database(':memory:');

  // สร้าง schema สำหรับ test
  db.exec(`
    CREATE TABLE IF NOT EXISTS Collection (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      ownerId TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_collection_owner ON Collection(ownerId);

    CREATE TABLE IF NOT EXISTS Bookmark (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      ownerId TEXT NOT NULL,
      collectionId TEXT REFERENCES Collection(id) ON DELETE SET NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_bookmark_owner ON Bookmark(ownerId);
  `);

  return db;
}

/**
 * สร้าง CUID-like unique ID สำหรับ test
 */
export function generateId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Mock PrismaService ที่ใช้ in-memory SQLite
 */
export class TestPrismaService {
  private db: Database.Database;

  constructor(db: Database.Database) {
    this.db = db;
  }

  get collection() {
    const db = this.db;
    return {
      findMany: ({ where, orderBy }: any = {}) => {
        let query = 'SELECT * FROM Collection';
        const params: any[] = [];

        if (where?.ownerId) {
          query += ' WHERE ownerId = ?';
          params.push(where.ownerId);
        }

        if (orderBy?.createdAt === 'desc') {
          query += ' ORDER BY createdAt DESC';
        }

        return Promise.resolve(db.prepare(query).all(...params));
      },

      findFirst: ({ where }: any = {}) => {
        let query = 'SELECT * FROM Collection WHERE 1=1';
        const params: any[] = [];

        if (where?.id) {
          query += ' AND id = ?';
          params.push(where.id);
        }
        if (where?.ownerId) {
          query += ' AND ownerId = ?';
          params.push(where.ownerId);
        }

        return Promise.resolve(db.prepare(query).get(...params) || null);
      },

      findUnique: ({ where }: any = {}) => {
        let query = 'SELECT * FROM Collection WHERE 1=1';
        const params: any[] = [];

        if (where?.id) {
          query += ' AND id = ?';
          params.push(where.id);
        }

        return Promise.resolve(db.prepare(query).get(...params) || null);
      },

      create: ({ data }: any) => {
        const id = generateId();
        const now = new Date().toISOString();
        db.prepare(
          'INSERT INTO Collection (id, name, ownerId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
        ).run(id, data.name, data.ownerId, now, now);

        return Promise.resolve(
          db.prepare('SELECT * FROM Collection WHERE id = ?').get(id),
        );
      },

      update: ({ where, data }: any) => {
        const now = new Date().toISOString();
        db.prepare(
          'UPDATE Collection SET name = ?, updatedAt = ? WHERE id = ?',
        ).run(data.name, now, where.id);

        return Promise.resolve(
          db.prepare('SELECT * FROM Collection WHERE id = ?').get(where.id),
        );
      },

      delete: ({ where }: any) => {
        const record = db
          .prepare('SELECT * FROM Collection WHERE id = ?')
          .get(where.id);
        // SET NULL on bookmarks referencing this collection
        db.prepare(
          'UPDATE Bookmark SET collectionId = NULL WHERE collectionId = ?',
        ).run(where.id);
        db.prepare('DELETE FROM Collection WHERE id = ?').run(where.id);
        return Promise.resolve(record);
      },
    };
  }

  get bookmark() {
    const db = this.db;
    return {
      findMany: ({ where, orderBy }: any = {}) => {
        let query = 'SELECT * FROM Bookmark WHERE 1=1';
        const params: any[] = [];

        if (where?.ownerId) {
          query += ' AND ownerId = ?';
          params.push(where.ownerId);
        }
        if (where?.collectionId === null) {
          query += ' AND collectionId IS NULL';
        } else if (where?.collectionId) {
          query += ' AND collectionId = ?';
          params.push(where.collectionId);
        }

        if (orderBy?.createdAt === 'desc') {
          query += ' ORDER BY createdAt DESC';
        }

        return Promise.resolve(db.prepare(query).all(...params));
      },

      findFirst: ({ where }: any = {}) => {
        let query = 'SELECT * FROM Bookmark WHERE 1=1';
        const params: any[] = [];

        if (where?.id) {
          query += ' AND id = ?';
          params.push(where.id);
        }
        if (where?.ownerId) {
          query += ' AND ownerId = ?';
          params.push(where.ownerId);
        }

        return Promise.resolve(db.prepare(query).get(...params) || null);
      },

      create: ({ data }: any) => {
        const id = generateId();
        const now = new Date().toISOString();
        db.prepare(
          'INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ).run(
          id,
          data.title,
          data.url,
          data.ownerId,
          data.collectionId ?? null,
          now,
          now,
        );

        return Promise.resolve(
          db.prepare('SELECT * FROM Bookmark WHERE id = ?').get(id),
        );
      },

      update: ({ where, data }: any) => {
        const now = new Date().toISOString();
        const current: any = db
          .prepare('SELECT * FROM Bookmark WHERE id = ?')
          .get(where.id);
        const title = data.title ?? current.title;
        const url = data.url ?? current.url;
        const collectionId =
          'collectionId' in data
            ? (data.collectionId ?? null)
            : current.collectionId;
        db.prepare(
          'UPDATE Bookmark SET title = ?, url = ?, collectionId = ?, updatedAt = ? WHERE id = ?',
        ).run(title, url, collectionId, now, where.id);

        return Promise.resolve(
          db.prepare('SELECT * FROM Bookmark WHERE id = ?').get(where.id),
        );
      },

      delete: ({ where }: any) => {
        const record = db
          .prepare('SELECT * FROM Bookmark WHERE id = ?')
          .get(where.id);
        db.prepare('DELETE FROM Bookmark WHERE id = ?').run(where.id);
        return Promise.resolve(record);
      },
    };
  }
}
