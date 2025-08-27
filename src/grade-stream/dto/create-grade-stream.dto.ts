import { IsNotEmpty } from 'class-validator';

export class CreateGradeStreamDto {
  @IsNotEmpty()
  gradeId: string;

  @IsNotEmpty()
  streamId: string;
}
