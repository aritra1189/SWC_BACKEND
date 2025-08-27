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
import { LevelDegreeService } from './level-degree.service';
import { CreateLevelDegreeDto } from './dto/create-level-degree.dto';
import { UpdateLevelDegreeDto } from './dto/update-level-degree.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('level-degree')
export class LevelDegreeController {
  constructor(private readonly levelDegreeService: LevelDegreeService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateLevelDegreeDto) {
    return this.levelDegreeService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.levelDegreeService.findAll();
  }

  @Get(':levelId')
  findByUser(@Param('levelId') levelId: string) {
    return this.levelDegreeService.findByUser(levelId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.levelDegreeService.remove(id);
  }
}
