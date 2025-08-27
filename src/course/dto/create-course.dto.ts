import { IsString, IsOptional, IsNumber, IsEnum, IsArray, IsUUID } from 'class-validator';
import { AccessTypes, DefaultStatus } from '../../enum';

export class CreateCourseDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsString()
  imagePath: string;

  @IsOptional()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  discountPrice: number;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessType: AccessTypes;

  @IsOptional()
  @IsEnum(DefaultStatus)
  status: DefaultStatus;

  @IsOptional()
  @IsNumber()
  totalDuration: number;

  @IsOptional()
  @IsNumber()
  totalLectures: number;

  @IsOptional()
  @IsString()
  level: string;

  @IsOptional()
  @IsString()
  requirements: string;

  @IsOptional()
  @IsString()
  whatYouWillLearn: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  unitIds: string[];
}

export class UpdateCourseDto {
  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  discountPrice: number;

  @IsOptional()
  @IsEnum(AccessTypes)
  accessType: AccessTypes;

  @IsOptional()
  @IsEnum(DefaultStatus)
  status: DefaultStatus;

  @IsOptional()
  @IsNumber()
  totalDuration: number;

  @IsOptional()
  @IsNumber()
  totalLectures: number;

  @IsOptional()
  @IsString()
  level: string;

  @IsOptional()
  @IsString()
  requirements: string;

  @IsOptional()
  @IsString()
  whatYouWillLearn: string;

  @IsOptional()
  @IsArray()
  unitIds: string[];
}