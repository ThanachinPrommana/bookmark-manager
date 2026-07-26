import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { CollectionsService } from './collections.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';

interface AuthenticatedRequest extends Request {
  user: { ownerId: string };
}

@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.collectionsService.findAll(req.user.ownerId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.collectionsService.findOne(id, req.user.ownerId);
  }

  @Post()
  create(
    @Body() createCollectionDto: CreateCollectionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.collectionsService.create(createCollectionDto, req.user.ownerId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateCollectionDto: UpdateCollectionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.collectionsService.update(
      id,
      updateCollectionDto,
      req.user.ownerId,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.collectionsService.remove(id, req.user.ownerId);
  }
}
