/**
 * seed.ts — สร้างข้อมูลตัวอย่างสำหรับ 2 test users
 *
 * รัน: npx ts-node prisma/seed.ts
 *
 * หมายเหตุ: โปรเจกต์นี้ใช้ Auth0 สำหรับ authentication ดังนั้น
 * "user" ในที่นี้คือ ownerId (Auth0 sub claim) ไม่ใช่ record ในฐานข้อมูล
 * Seed script นี้จะสร้าง Collections และ Bookmarks สำหรับ 2 user จำลอง
 */

import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(__dirname, '../dev.db');
const db = new Database(DB_PATH);

function generateId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
}

function now(): string {
  return new Date().toISOString();
}

// -------------------------------------------------------------------
// Test Users (Auth0 sub claims)
// ในการทดสอบ manual ให้ login ด้วย email เหล่านี้
// -------------------------------------------------------------------
const USER_A_ID = 'auth0|seed-user-candidate-001';  // candidate@test.com
const USER_B_ID = 'auth0|seed-user-candidate-002';  // candidate2@test.com

// -------------------------------------------------------------------
// ล้างข้อมูลเก่าของ seed users ก่อน (idempotent)
// -------------------------------------------------------------------
db.prepare('DELETE FROM Bookmark WHERE ownerId = ? OR ownerId = ?').run(USER_A_ID, USER_B_ID);
db.prepare('DELETE FROM Collection WHERE ownerId = ? OR ownerId = ?').run(USER_A_ID, USER_B_ID);

// -------------------------------------------------------------------
// User A — candidate@test.com
// -------------------------------------------------------------------
const colWork = generateId();
const colPersonal = generateId();

db.prepare(`INSERT INTO Collection (id, name, ownerId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)`)
  .run(colWork, 'Work Resources', USER_A_ID, now(), now());

db.prepare(`INSERT INTO Collection (id, name, ownerId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)`)
  .run(colPersonal, 'Personal', USER_A_ID, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'NestJS Documentation', 'https://nestjs.com', USER_A_ID, colWork, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'Prisma ORM', 'https://www.prisma.io', USER_A_ID, colWork, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'Auth0 Docs', 'https://auth0.com/docs', USER_A_ID, colWork, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'GitHub', 'https://github.com', USER_A_ID, colPersonal, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'Uncategorized Link (User A)', 'https://example-userA.com', USER_A_ID, null, now(), now());

// -------------------------------------------------------------------
// User B — candidate2@test.com (ใช้ทดสอบ privacy isolation)
// -------------------------------------------------------------------
const colUserB = generateId();

db.prepare(`INSERT INTO Collection (id, name, ownerId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)`)
  .run(colUserB, 'User B Collection (Should be Invisible to User A)', USER_B_ID, now(), now());

db.prepare(`INSERT INTO Bookmark (id, title, url, ownerId, collectionId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)
  .run(generateId(), 'User B Secret Bookmark', 'https://secret.userB.com', USER_B_ID, colUserB, now(), now());

// -------------------------------------------------------------------
console.log('✅ Seed complete!');
console.log(`   User A (${USER_A_ID}): 2 collections, 5 bookmarks`);
console.log(`   User B (${USER_B_ID}): 1 collection, 1 bookmark`);
console.log('');
console.log('   For manual testing, log in with candidate@test.com');
console.log('   and verify that User B data is NOT visible.');
