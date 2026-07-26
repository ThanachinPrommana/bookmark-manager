/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { APP_GUARD } from '@nestjs/core';
import { CollectionsModule } from './../src/collections/collections.module';
import { PrismaModule } from './../src/prisma/prisma.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { createTestDatabase, TestPrismaService } from './test-database.helper';
import Database from 'better-sqlite3';

// -------------------------------------------------------------------
// Mock AuthGuard: จำลอง user context โดยไม่ต้องมี Auth0 จริง
// -------------------------------------------------------------------
const createMockAuthGuard = (ownerId: string) => ({
  canActivate: (context: any) => {
    const req = context.switchToHttp().getRequest();
    req.user = { ownerId };
    return true;
  },
});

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
    imports: [CollectionsModule, PrismaModule],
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
describe('Collections (e2e)', () => {
  let userAApp: INestApplication<App>;
  let userBApp: INestApplication<App>;
  let sharedDb: Database.Database;

  const USER_A = 'auth0|user-A-test';
  const USER_B = 'auth0|user-B-test';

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
    let collectionId: string;

    it('POST /collections — สร้าง collection สำเร็จ', async () => {
      const res = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'My Work Links' });

      if (res.status !== 201) {
        console.error(res.body);
      }

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.name).toBe('My Work Links');
      expect(res.body.ownerId).toBe(USER_A);
      collectionId = res.body.id;
    });

    it('GET /collections — ดูรายการ collections ของตัวเอง', async () => {
      const res = await request(userAApp.getHttpServer())
        .get('/collections')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((c: any) => c.id === collectionId);
      expect(found).toBeDefined();
    });

    it('GET /collections/:id — ดู collection ตาม id', async () => {
      const res = await request(userAApp.getHttpServer())
        .get(`/collections/${collectionId}`)
        .expect(200);

      expect(res.body.id).toBe(collectionId);
      expect(res.body.name).toBe('My Work Links');
    });

    it('PATCH /collections/:id — แก้ไขชื่อ collection', async () => {
      const res = await request(userAApp.getHttpServer())
        .patch(`/collections/${collectionId}`)
        .send({ name: 'Updated Work Links' })
        .expect(200);

      expect(res.body.name).toBe('Updated Work Links');
    });

    it('DELETE /collections/:id — ลบ collection', async () => {
      await request(userAApp.getHttpServer())
        .delete(`/collections/${collectionId}`)
        .expect(200);

      // ตรวจสอบว่าหายไปแล้ว
      await request(userAApp.getHttpServer())
        .get(`/collections/${collectionId}`)
        .expect(404);
    });
  });

  // ------------------------------------------------------------------
  // Privacy Invariant Tests — Cross-Tenant Access MUST be Blocked
  // ------------------------------------------------------------------
  describe('🔒 Privacy Invariant — Cross-Tenant Access', () => {
    let userACollectionId: string;

    beforeAll(async () => {
      // User A สร้าง collection
      const res = await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: 'User A Private Collection' })
        .expect(201);
      userACollectionId = res.body.id;
    });

    afterAll(async () => {
      // ทำความสะอาด
      await request(userAApp.getHttpServer())
        .delete(`/collections/${userACollectionId}`)
        .catch(() => null);
    });

    it('User B ไม่สามารถ GET collection ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .get(`/collections/${userACollectionId}`)
        .expect(404);
    });

    it('User B ไม่สามารถ PATCH collection ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .patch(`/collections/${userACollectionId}`)
        .send({ name: 'Hacked!' })
        .expect(404);
    });

    it('User B ไม่สามารถ DELETE collection ของ User A (ต้องได้ 404)', async () => {
      await request(userBApp.getHttpServer())
        .delete(`/collections/${userACollectionId}`)
        .expect(404);
    });

    it('User B GET /collections ต้องไม่เห็น collection ของ User A', async () => {
      const res = await request(userBApp.getHttpServer())
        .get('/collections')
        .expect(200);

      const leaked = res.body.find((c: any) => c.id === userACollectionId);
      expect(leaked).toBeUndefined();
    });

    it('User A ยังคง GET collection ของตัวเองได้ตามปกติ', async () => {
      await request(userAApp.getHttpServer())
        .get(`/collections/${userACollectionId}`)
        .expect(200);
    });
  });

  // ------------------------------------------------------------------
  // Validation Tests
  // ------------------------------------------------------------------
  describe('Validation', () => {
    it('POST /collections ที่ไม่มี name ต้องได้ 400', async () => {
      await request(userAApp.getHttpServer())
        .post('/collections')
        .send({})
        .expect(400);
    });

    it('POST /collections ที่ name ว่างเปล่า ต้องได้ 400', async () => {
      await request(userAApp.getHttpServer())
        .post('/collections')
        .send({ name: '' })
        .expect(400);
    });
  });
});
