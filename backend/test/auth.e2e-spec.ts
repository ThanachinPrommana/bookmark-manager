/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, UnauthorizedException } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { BookmarksModule } from './../src/bookmarks/bookmarks.module';
import { PrismaModule } from './../src/prisma/prisma.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { APP_GUARD } from '@nestjs/core';
import { createTestDatabase, TestPrismaService } from './test-database.helper';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const db = createTestDatabase();
    const testPrisma = new TestPrismaService(db);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [BookmarksModule, PrismaModule],
      providers: [
        {
          provide: APP_GUARD,
          // ใช้ mock AuthGuard ที่จำลองพฤติกรรม fail ถ้าไม่มี user/token
          useValue: {
            canActivate: (context: any) => {
              const req = context.switchToHttp().getRequest();
              if (!req.headers.authorization) {
                throw new UnauthorizedException();
              }
              return true;
            },
          },
        },
      ],
    })
      .overrideProvider(PrismaService)
      .useValue(testPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /bookmarks (without auth) should return 401', () => {
    return request(app.getHttpServer()).get('/bookmarks').expect(401);
  });
});
