import { IsNotEmpty } from 'class-validator';

export class CreateLevelDegreeDto {
  @IsNotEmpty()
  levelId: string;

  @IsNotEmpty()
  degreeId: string;
}
