import { IsNotEmpty, IsOptional, MaxLength, MinLength } from 'class-validator';

export class CreateContactUsDto {
  @IsNotEmpty()
  @MinLength(1)
  query: string;

  @IsOptional()
  accountId: string;
}
