import {
  Controller,
  Get,
  Post,
  Put,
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
import { ReplaceBookmarkDto } from './dto/replace-bookmark.dto';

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

  /** PUT /bookmarks/:id — replace all fields (full update) */
  @Put(':id')
  replace(
    @Param('id') id: string,
    @Body() replaceBookmarkDto: ReplaceBookmarkDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookmarksService.replace(
      id,
      req.user.ownerId,
      replaceBookmarkDto,
    );
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateBookmarkDto: UpdateBookmarkDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookmarksService.update(
      id,
      req.user.ownerId,
      updateBookmarkDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.bookmarksService.remove(id, req.user.ownerId);
  }
}
