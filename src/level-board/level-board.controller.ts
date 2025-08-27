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
import { LevelBoardService } from './level-board.service';
import { CreateLevelBoardDto } from './dto/create-level-board.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('level-board')
export class LevelBoardController {
  constructor(private readonly levelBoardService: LevelBoardService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateLevelBoardDto) {
    return this.levelBoardService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.levelBoardService.findAll();
  }

  @Get(':levelId')
  findByUser(@Param('levelId') levelId: string) {
    return this.levelBoardService.findByUser(levelId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.levelBoardService.remove(id);
  }
}
