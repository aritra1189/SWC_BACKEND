import { Type } from 'class-transformer';
import {
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsNotEmpty,
  IsNumber,
  Max,
  Min,
  IsEnum,
} from 'class-validator';
import { Gender } from 'src/enum';

export class UpdateUserDetailDto {
  @IsOptional()
  @IsString()
  @MinLength(0)
  @MaxLength(50)
  name: string;

  @IsOptional()
  @MinLength(0)
  @MaxLength(50)
  mobileNumber: string;

  @IsOptional()
  gender: Gender;

  @IsOptional()
  @MinLength(0)
  @MaxLength(10)
  age: string;

  @IsOptional()
  @MinLength(0)
  @MaxLength(5000)
  institution: string;

  @IsOptional()
  @MinLength(0)
  @MaxLength(5000)
  address: string;

  @IsOptional()
  accountId: string;
}

export class PaginationSDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(10)
  @Max(50)
  limit: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  offset: number;

  @IsOptional()
  keyword: string;
}
