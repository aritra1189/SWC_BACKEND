import { PartialType } from '@nestjs/swagger';
import { CreateLevelDegreeDto } from './create-level-degree.dto';

export class UpdateLevelDegreeDto extends PartialType(CreateLevelDegreeDto) {}
