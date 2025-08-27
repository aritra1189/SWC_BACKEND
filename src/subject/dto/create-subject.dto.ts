import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSubjectDto {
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

  @IsNotEmpty()
  subMasterId: string;

  @IsOptional()
  @IsString()
  examId: string;
}

export class SubjectPaginationDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(5)
  @Max(200)
  limit: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  offset: number;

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
