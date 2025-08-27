import { IsEnum, IsNotEmpty, IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { DefaultStatus, AccessTypes } from 'src/enum';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';
import { Type } from 'class-transformer';
import e from 'express';

export class CreateMcqTestDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  totalQuestions: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  timeLimit: number;

  @IsNotEmpty()
  @IsString()
  subjectId: string;

  @IsNotEmpty()
  @IsString()
  unitId: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  price: number;

  

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;
}

export class UpdateMcqTestDto {
  @IsOptional()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  totalQuestions: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  timeLimit: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  price: number;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;
}

export class McqTestPaginationDto {
  @IsOptional()
  @IsString()
  subjectId: string;

  @IsOptional()
  @IsString()
  unitId: string;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(5)
  @Max(100)
  limit: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  offset: number;
}

export class McqTestFilterDto {
  @IsOptional()
  @IsString()
  subjectId: string;

  @IsOptional()
  @IsString()
  unitId: string;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;

}