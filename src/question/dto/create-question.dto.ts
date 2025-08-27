import { IsEnum, IsNotEmpty, IsOptional, IsString, IsNumber, IsArray, ValidateNested, IsBoolean } from 'class-validator';
import { DefaultStatus, QuestionType } from 'src/enum';
import { CommonPaginationDto } from 'src/common/dto/common-pagination.dto';
import { Type } from 'class-transformer';

export class CreateOptionDto {
  @IsNotEmpty()
  @IsString()
  optionText: string;

  @IsNotEmpty()
  @IsBoolean()
  isCorrect: boolean;

  @IsOptional()
  @IsString()
  optionOrder?: string;
}

export class CreateQuestionDto {
  @IsNotEmpty()
  @IsString()
  questionText: string;

  @IsNotEmpty()
  @IsEnum(QuestionType)
  questionType: QuestionType;

  @IsOptional()
  @IsString()
  explanation: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  marks: number;

  @IsNotEmpty()
  @IsString()
  mcqTestId: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOptionDto)
  options: CreateOptionDto[];
}

export class UpdateQuestionDto {
  @IsOptional()
  @IsString()
  questionText: string;

  @IsOptional()
  @IsEnum(QuestionType)
  questionType: QuestionType;

  @IsOptional()
  @IsString()
  explanation: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  marks: number;

  @IsOptional()
  @IsEnum(DefaultStatus)
  status: DefaultStatus;
}

export class QuestionPaginationDto extends CommonPaginationDto {
  @IsOptional()
  @IsString()
  mcqTestId: string;

  @IsOptional()
  @IsEnum(QuestionType)
  questionType: QuestionType;
}

export class QuestionFilterDto extends CommonPaginationDto {
  @IsOptional()
  @IsString()
  semesterId: string;

  @IsOptional()
  @IsString()
  boardId: string;

  @IsOptional()
  @IsString()
  levelId: string;

  @IsOptional()
  @IsString()
  subjectId: string;

  @IsOptional()
  @IsString()
  masterSubId: string;

  @IsOptional()
  @IsString()
  gradeId: string;

  @IsOptional()
  @IsString()
  streamId: string;

  @IsOptional()
  @IsString()
  degreeId: string;

  @IsOptional()
  @IsString()
  universityId: string;

  @IsOptional()
  @IsString()
  examId: string;

  @IsOptional()
  @IsString()
  examTypeId: string;

  @IsOptional()
  @IsString()
  unitId: string;

  @IsOptional()
  @IsEnum(QuestionType)
  questionType: QuestionType;
}

export class AddPreviousQuestionDto {
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @IsNotEmpty()
  @IsString()
  mcqTestId: string;
}