import { IsNotEmpty } from 'class-validator';

export class UpdateGradeDto {
  @IsNotEmpty()
  name: string;
}
