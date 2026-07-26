import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { ReplaceCollectionDto } from './dto/replace-collection.dto';

@Injectable()
export class CollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(ownerId: string) {
    return this.prisma.collection.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, ownerId: string) {
    const collection = await this.prisma.collection.findFirst({
      where: { id, ownerId },
    });

    if (!collection) {
      throw new NotFoundException(`Collection not found`);
    }

    return collection;
  }

  /** GET /collections/:id/bookmarks — คืน bookmarks ทั้งหมดใน collection นี้ */
  async findBookmarks(id: string, ownerId: string) {
    // ตรวจสอบก่อนว่า collection เป็นของ user คนนี้
    await this.findOne(id, ownerId);

    return this.prisma.bookmark.findMany({
      where: { collectionId: id, ownerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateCollectionDto, ownerId: string) {
    return this.prisma.collection.create({
      data: {
        name: dto.name,
        ownerId,
      },
    });
  }

  /** PUT /collections/:id — replace all fields */
  async replace(id: string, dto: ReplaceCollectionDto, ownerId: string) {
    await this.findOne(id, ownerId);

    return this.prisma.collection.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async update(id: string, dto: UpdateCollectionDto, ownerId: string) {
    // ตรวจสอบ ownership ก่อน (จะ throw NotFoundException ถ้าไม่ใช่เจ้าของ)
    await this.findOne(id, ownerId);

    return this.prisma.collection.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async remove(id: string, ownerId: string) {
    // ตรวจสอบ ownership ก่อน
    await this.findOne(id, ownerId);

    return this.prisma.collection.delete({
      where: { id },
    });
  }
}
