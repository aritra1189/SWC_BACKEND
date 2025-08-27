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
import { BoardGradeService } from './board-grade.service';
import { CreateBoardGradeDto } from './dto/create-board-grade.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';

@Controller('board-grade')
export class BoardGradeController {
  constructor(private readonly boardGradeService: BoardGradeService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateBoardGradeDto) {
    return this.boardGradeService.create(dto);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.boardGradeService.findAll();
  }

  @Get(':boardId')
  findByUser(@Param('boardId') boardId: string) {
    return this.boardGradeService.findByUser(boardId);
  }

  @Delete('remove/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.boardGradeService.remove(id);
  }
}
