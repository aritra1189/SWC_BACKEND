import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { StreamSemService } from './stream-sem.service';
import { CreateStreamSemDto } from './dto/create-stream-sem.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('stream-sem')
export class StreamSemController {
  constructor(private readonly streamSemService: StreamSemService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateStreamSemDto) {
    return this.streamSemService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.streamSemService.findAll();
  }

  @Get(':streamId')
  findByUser(@Param('streamId') streamId: string) {
    return this.streamSemService.findByUser(streamId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.streamSemService.remove(id);
  }
}
