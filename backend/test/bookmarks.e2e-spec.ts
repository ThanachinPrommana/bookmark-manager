/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { APP_GUARD } from '@nestjs/core';
import { BookmarksModule } from './../src/bookmarks/bookmarks.module';
import { CollectionsModule } from './../src/collections/collections.module';
import { PrismaModule } from './../src/prisma/prisma.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { createTestDatabase, TestPrismaService } from './test-database.helper';
import Database from 'better-sqlite3';

// -------------------------------------------------------------------
// สร้าง NestJS app จำลองที่ inject user context โดยไม่ต้องมี Auth0 จริง
// -------------------------------------------------------------------
async function createApp(
  ownerId: string,
  db: Database.Database,
): Promise<INestApplication<App>> {
  const testPrisma = new TestPrismaService(db);

  const mockAuthGuard = {
    canActivate: (context: any) => {
      const req = context.switchToHttp().getRequest();
      req.user = { ownerId };
      return true;
    },
  };

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [BookmarksModule, CollectionsModule, PrismaModule],
    providers: [
      {
        provide: APP_GUARD,
        useValue: mockAuthGuard,
      },
    ],
  })
    .overrideProvider(PrismaService)
    .useValue(testPrisma)
    .compile();

  const app = moduleFixture.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.init();
  return app as INestApplication<App>;
}

// -------------------------------------------------------------------
describe('Bookmarks (e2e)', () => {
  let userAApp: INestApplication<App>;
  let userBApp: INestApplication<App>;
  let sharedDb: Database.Database;

  const USER_A = 'auth0|user-A-bookmark-test';
  const USER_B = 'auth0|user-B-bookmark-test';

  beforeAll(async () => {
    // ใช้ DB เดียวกันเพื่อทดสอบ cross-tenant isolation
    sharedDb = createTestDatabase();
    userAApp = await createApp(USER_A, sharedDb);
    userBApp = await createApp(USER_B, sharedDb);
  });

  afterAll(async () => {
    await userAApp.close();
    await userBApp.close();
    sharedDb.close();
  });

  // ------------------------------------------------------------------
  // CRUD Tests (User A)
  // ------------------------------------------------------------------
  describe('CRUD — User A', () => {
    let bookmarkId: string;

    it('POST /bookmarks — สร้าง bookmark สำเร็จ', async () => {
      const res = await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'Google', url: 'https://google.com' });

      if (res.status !== 201) {
        console.error(res.body);
      }

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Google');
      expect(res.body.url).toBe('https://google.com');
      expect(res.body.ownerId).toBe(USER_A);
      expect(res.body.collectionId).toBeNull();
      bookmarkId = res.body.id;
    });

    it('GET /bookmarks — ดูรายการ bookmarks ของตัวเอง', async () => {
      const res = await request(userAApp.getHttpServer())
        .get('/bookmarks')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((b: any) => b.id === bookmarkId);
      expect(found).toBeDefined();
    });

    it('GET /bookmarks/:id — ดู bookmark ตาม id', async () => {
      const res = await request(userAApp.getHttpServer())
        .get(`/bookmarks/${bookmarkId}`)
        .expect(200);

      expect(res.body.id).toBe(bookmarkId);
      expect(res.body.title).toBe('Google');
    });

    it('PATCH /bookmarks/:id — แก้ไข bookmark', async () => {
      const res = await request(userAApp.getHttpServer())
        .patch(`/bookmarks/${bookmarkId}`)
        .send({ title: 'Google Search' })
        .expect(200);

      expect(res.body.title).toBe('Google Search');
    });

    it('DELETE /bookmarks/:id — ลบ bookmark', async () => {
      await request(userAApp.getHttpServer())
        .delete(`/bookmarks/${bookmarkId}`)
        .expect(200);

      // ตรวจสอบว่าหายไปแล้ว
      await request(userAApp.getHttpServer())
        .get(`/bookmarks/${bookmarkId}`)
        .expect(404);
    });
  });

  // ------------------------------------------------------------------
  // Filter Tests
  // ------------------------------------------------------------------
  describe('Filter by collectionId', () => {
    let collectionId: string;
    let bookmarkInCollection: string;
    let bookmarkUncategorized: string;

    beforeAll(async () => {
      // สร้าง collection
      const colRes = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'Tech Links' })
        .expect(201);
      collectionId = colRes.body.id;

      // สร้าง bookmark ใน collection
      const b1 = await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'NestJS Docs', url: 'https://nestjs.com', collectionId })
        .expect(201);
      bookmarkInCollection = b1.body.id;

      // สร้าง bookmark แบบ uncategorized
      const b2 = await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'GitHub', url: 'https://github.com' })
        .expect(201);
      bookmarkUncategorized = b2.body.id;
    });

    it('GET /bookmarks?collectionId=<id> — ต้องคืนเฉพาะ bookmark ใน collection', async () => {
      const res = await request(userAApp.getHttpServer())
        .get(`/bookmarks?collectionId=${collectionId}`)
        .expect(200);

      const ids = res.body.map((b: any) => b.id);
      expect(ids).toContain(bookmarkInCollection);
      expect(ids).not.toContain(bookmarkUncategorized);
    });

    it('GET /bookmarks?collectionId=uncategorized — ต้องคืนเฉพาะ bookmark ที่ไม่มี collection', async () => {
      const res = await request(userAApp.getHttpServer())
        .get('/bookmarks?collectionId=uncategorized')
        .expect(200);

      const ids = res.body.map((b: any) => b.id);
      expect(ids).toContain(bookmarkUncategorized);
      expect(ids).not.toContain(bookmarkInCollection);
    });

    it('GET /bookmarks — คืน bookmark ทั้งหมด (ไม่มี filter)', async () => {
      const res = await request(userAApp.getHttpServer())
        .get('/bookmarks')
        .expect(200);

      const ids = res.body.map((b: any) => b.id);
      expect(ids).toContain(bookmarkInCollection);
      expect(ids).toContain(bookmarkUncategorized);
    });
  });

  // ------------------------------------------------------------------
  // SetNull Behavior — ลบ Collection แล้ว Bookmark ต้องไม่หาย
  // ------------------------------------------------------------------
  describe('🔗 SetNull — ลบ Collection แล้ว Bookmark เป็น Uncategorized', () => {
    let collectionId: string;
    let bookmarkId: string;

    beforeAll(async () => {
      const colRes = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'To Be Deleted' })
        .expect(201);
      collectionId = colRes.body.id;

      const bRes = await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({
          title: 'Orphan Bookmark',
          url: 'https://orphan.example.com',
          collectionId,
        })
        .expect(201);
      bookmarkId = bRes.body.id;
    });

    it('ลบ collection แล้ว bookmark ยังอยู่ (collectionId = null)', async () => {
      // ลบ collection
      await request(userAApp.getHttpServer())
        .delete(`/collections/${collectionId}`)
        .expect(200);

      // bookmark ต้องยังอยู่ แต่ collectionId = null
      const res = await request(userAApp.getHttpServer())
        .get(`/bookmarks/${bookmarkId}`)
        .expect(200);

      expect(res.body.id).toBe(bookmarkId);
      expect(res.body.collectionId).toBeNull();
    });

    it('bookmark ที่กลายเป็น uncategorized ปรากฏใน ?collectionId=uncategorized', async () => {
      const res = await request(userAApp.getHttpServer())
        .get('/bookmarks?collectionId=uncategorized')
        .expect(200);

      const ids = res.body.map((b: any) => b.id);
      expect(ids).toContain(bookmarkId);
    });
  });

  // ------------------------------------------------------------------
  // Privacy Invariant Tests — Cross-Tenant Access MUST be Blocked
  // ------------------------------------------------------------------
  describe('🔒 Privacy Invariant — Cross-Tenant Access', () => {
    let userABookmarkId: string;

    beforeAll(async () => {
      // User A สร้าง bookmark
      const res = await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'User A Secret', url: 'https://secret.userA.com' })
        .expect(201);
      userABookmarkId = res.body.id;
    });

    afterAll(async () => {
      await request(userAApp.getHttpServer())
        .delete(`/bookmarks/${userABookmarkId}`)
        .catch(() => null);
    });

    it('User B ไม่สามารถ GET bookmark ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .get(`/bookmarks/${userABookmarkId}`)
        .expect(404);
    });

    it('User B ไม่สามารถ PATCH bookmark ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .patch(`/bookmarks/${userABookmarkId}`)
        .send({ title: 'Hacked!' })
        .expect(404);
    });

    it('User B ไม่สามารถ DELETE bookmark ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .delete(`/bookmarks/${userABookmarkId}`)
        .expect(404);
    });

    it('User B GET /bookmarks ต้องไม่เห็น bookmark ของ User A', async () => {
      const res = await request(userBApp.getHttpServer())
        .get('/bookmarks')
        .expect(200);

      const leaked = res.body.find((b: any) => b.id === userABookmarkId);
      expect(leaked).toBeUndefined();
    });

    it('User A ยังคง GET bookmark ของตัวเองได้ตามปกติ', async () => {
      await request(userAApp.getHttpServer())
        .get(`/bookmarks/${userABookmarkId}`)
        .expect(200);
    });

    it('User B ไม่สามารถ POST bookmark ลงใน collection ของ User A (ต้องได้ 403)', async () => {
      // Create a collection for User A
      const colRes = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'User A Collection for IDOR' })
        .expect(201);
      const userACollectionId = colRes.body.id;

      // User B tries to assign a new bookmark to User A's collection
      await request(userBApp.getHttpServer())
        .post('/bookmarks')
        .send({
          title: 'User B Bookmark',
          url: 'https://b.com',
          collectionId: userACollectionId,
        })
        .expect(403);
    });

    it('User B ไม่สามารถ PATCH/PUT bookmark ของตัวเอง ให้ไปอยู่ใน collection ของ User A (ต้องได้ 403)', async () => {
      // Create a collection for User A
      const colRes = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'User A Collection 2' })
        .expect(201);
      const userACollectionId = colRes.body.id;

      // Create a bookmark for User B
      const bRes = await request(userBApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'User B Bookmark', url: 'https://b.com' })
        .expect(201);
      const userBBookmarkId = bRes.body.id;

      // User B tries to move it to User A's collection via PATCH
      await request(userBApp.getHttpServer())
        .patch(`/bookmarks/${userBBookmarkId}`)
        .send({ collectionId: userACollectionId })
        .expect(403);

      // User B tries to move it to User A's collection via PUT
      await request(userBApp.getHttpServer())
        .put(`/bookmarks/${userBBookmarkId}`)
        .send({
          title: 'User B Bookmark',
          url: 'https://b.com',
          collectionId: userACollectionId,
        })
        .expect(403);
    });
  });

  // ------------------------------------------------------------------
  // Validation Tests
  // ------------------------------------------------------------------
  describe('Validation', () => {
    it('POST /bookmarks ที่ไม่มี title ต้องได้ 400', async () => {
      await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ url: 'https://example.com' })
        .expect(400);
    });

    it('POST /bookmarks ที่ไม่มี url ต้องได้ 400', async () => {
      await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({ title: 'Example' })
        .expect(400);
    });

    it('POST /bookmarks ที่ body ว่างเปล่า ต้องได้ 400', async () => {
      await request(userAApp.getHttpServer())
        .post('/bookmarks')
        .send({})
        .expect(400);
    });
  });
});
