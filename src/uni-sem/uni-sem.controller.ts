import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UniSemService } from './uni-sem.service';
import { CreateUniSemDto } from './dto/create-uni-sem.dto';
import { UpdateUniSemDto } from './dto/update-uni-sem.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('uni-sem')
export class UniSemController {
  constructor(private readonly uniSemService: UniSemService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateUniSemDto) {
    return this.uniSemService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.uniSemService.findAll();
  }

  @Get(':universityId')
  findByUser(@Param('universityId') universityId: string) {
    return this.uniSemService.findByUser(universityId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.uniSemService.remove(id);
  }
}
