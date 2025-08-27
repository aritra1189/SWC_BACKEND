import { IsNotEmpty } from 'class-validator';

export class CreateLevelBoardDto {
  @IsNotEmpty()
  levelId: string;

  @IsNotEmpty()
  boardId: string;
}
