import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { AttemptStatus } from 'src/enum';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';

export class CreateTestAttemptDto {
  @IsOptional()
  @IsString()
  userId: string;

  @IsNotEmpty()
  @IsUUID()
  mcqTestId: string;
}

export class SaveAnswerDto {
  @IsNotEmpty()
  @IsUUID()
  questionId: string;

  @IsNotEmpty()
  @IsUUID()
  selectedOptionId: string;
}

export class TestAttemptPaginationDto extends CommonPaginationDto {
  @IsOptional()
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsUUID()
  mcqTestId?: string;

  @IsOptional()
  @IsEnum(AttemptStatus)
  status?: AttemptStatus;
}