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
import { GradeStreamService } from './grade-stream.service';
import { CreateGradeStreamDto } from './dto/create-grade-stream.dto';
import { UpdateGradeStreamDto } from './dto/update-grade-stream.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('grade-stream')
export class GradeStreamController {
  constructor(private readonly gradeStreamService: GradeStreamService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateGradeStreamDto) {
    return this.gradeStreamService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.gradeStreamService.findAll();
  }

  @Get(':gradeId')
  findByUser(@Param('gradeId') gradeId: string) {
    return this.gradeStreamService.findByUser(gradeId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.gradeStreamService.remove(id);
  }
}
