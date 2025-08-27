import { IsNotEmpty } from 'class-validator';

export class CreateDegreeUniversityDto {
  @IsNotEmpty()
  degreeId: string;

  @IsNotEmpty()
  universityId: string;
}
