import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookmarkDto } from './dto/create-bookmark.dto';
import { UpdateBookmarkDto } from './dto/update-bookmark.dto';
import { ReplaceBookmarkDto } from './dto/replace-bookmark.dto';

@Injectable()
export class BookmarksService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateCollectionOwnership(
    collectionId: string,
    ownerId: string,
  ) {
    if (!collectionId) return;
    const collection = await this.prisma.collection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      throw new NotFoundException(`Collection not found`);
    }

    if (collection.ownerId !== ownerId) {
      throw new ForbiddenException(`You do not own this collection`);
    }
  }

  async create(dto: CreateBookmarkDto, ownerId: string) {
    if (dto.collectionId) {
      await this.validateCollectionOwnership(dto.collectionId, ownerId);
    }
    return this.prisma.bookmark.create({
      data: {
        title: dto.title,
        url: dto.url,
        ownerId,
        collectionId: dto.collectionId,
      },
    });
  }

  async findAll(ownerId: string, collectionId?: string) {
    const where: { ownerId: string; collectionId?: string | null } = {
      ownerId,
    };
    if (collectionId === 'uncategorized') {
      where.collectionId = null;
    } else if (collectionId && collectionId !== 'all') {
      where.collectionId = collectionId;
    }

    return this.prisma.bookmark.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, ownerId: string) {
    const bookmark = await this.prisma.bookmark.findFirst({
      where: { id, ownerId },
    });

    if (!bookmark) {
      throw new NotFoundException(`Bookmark not found`);
    }

    return bookmark;
  }

  /** PUT /bookmarks/:id — replace all fields */
  async replace(id: string, ownerId: string, dto: ReplaceBookmarkDto) {
    await this.findOne(id, ownerId);
    if (dto.collectionId) {
      await this.validateCollectionOwnership(dto.collectionId, ownerId);
    }

    return this.prisma.bookmark.update({
      where: { id },
      data: {
        title: dto.title,
        url: dto.url,
        collectionId: dto.collectionId ?? null,
      },
    });
  }

  async update(id: string, ownerId: string, dto: UpdateBookmarkDto) {
    await this.findOne(id, ownerId);
    if (dto.collectionId) {
      await this.validateCollectionOwnership(dto.collectionId, ownerId);
    }

    return this.prisma.bookmark.update({
      where: { id },
      data: {
        title: dto.title,
        url: dto.url,
        collectionId: dto.collectionId,
      },
    });
  }

  async remove(id: string, ownerId: string) {
    await this.findOne(id, ownerId);

    return this.prisma.bookmark.delete({
      where: { id },
    });
  }
}
