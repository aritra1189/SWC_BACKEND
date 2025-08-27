import { IsNotEmpty } from "class-validator";

export class CreateBoardGradeDto {
  @IsNotEmpty()
  boardId: string;

  @IsNotEmpty()
  gradeId: string;
}
