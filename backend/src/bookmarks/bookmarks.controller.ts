import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Req,
  Query,
  Patch,
} from '@nestjs/common';
import { Request } from 'express';
import { BookmarksService } from './bookmarks.service';
import { CreateBookmarkDto } from './dto/create-bookmark.dto';
import { UpdateBookmarkDto } from './dto/update-bookmark.dto';

interface AuthenticatedRequest extends Request {
  user: { ownerId: string };
}

@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post()
  create(
    @Body() createBookmarkDto: CreateBookmarkDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookmarksService.create(createBookmarkDto, req.user.ownerId);
  }

  @Get()
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('collectionId') collectionId?: string,
  ) {
    return this.bookmarksService.findAll(req.user.ownerId, collectionId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.bookmarksService.findOne(id, req.user.ownerId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBookmarkDto: UpdateBookmarkDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookmarksService.update(id, req.user.ownerId, updateBookmarkDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.bookmarksService.remove(id, req.user.ownerId);
  }
}
