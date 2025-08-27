import { IsEnum, IsNotEmpty, IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { DefaultStatus, AccessTypes } from 'src/enum';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';
import { Type } from 'class-transformer';

export class CreateVideoLectureDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  videoUrl: string;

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
  @IsNumber()
  @Type(() => Number)
  duration: number;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;
}

export class UpdateVideoLectureDto {
  @IsOptional()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  videoUrl: string;

  @IsOptional()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessTypes: AccessTypes;
}

export class VideoLecturePaginationDto {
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
export class Filter {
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