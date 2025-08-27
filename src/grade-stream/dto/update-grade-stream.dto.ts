import { PartialType } from '@nestjs/swagger';
import { CreateGradeStreamDto } from './create-grade-stream.dto';

export class UpdateGradeStreamDto extends PartialType(CreateGradeStreamDto) {}
