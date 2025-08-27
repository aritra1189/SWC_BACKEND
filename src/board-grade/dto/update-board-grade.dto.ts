import { PartialType } from '@nestjs/swagger';
import { CreateBoardGradeDto } from './create-board-grade.dto';

export class UpdateBoardGradeDto extends PartialType(CreateBoardGradeDto) {}
