import { IsOptional } from 'class-validator';

export class UpdateSubjectDto {
  @IsOptional()
  gradeId: string;

  @IsOptional()
  streamId: string;

  @IsOptional()
  semesterId: string;

  @IsOptional()
  degreeId: string;

  @IsOptional()
  universityId: string;

  @IsOptional()
  subMasterId: string;
}
