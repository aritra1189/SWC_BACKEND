import { PartialType } from '@nestjs/swagger';
import { CreateLevelBoardDto } from './create-level-board.dto';

export class UpdateLevelBoardDto extends PartialType(CreateLevelBoardDto) {}
