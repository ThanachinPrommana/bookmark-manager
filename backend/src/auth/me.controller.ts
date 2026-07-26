import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';

@Controller('me')
export class MeController {
  @Get()
  getProfile(@Req() req: Request & { user: { ownerId: string } }) {
    return { ownerId: req.user.ownerId };
  }
}
