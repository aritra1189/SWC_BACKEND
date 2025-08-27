import { PartialType } from '@nestjs/swagger';
import { CreateDegreeUniversityDto } from './create-degree-university.dto';

export class UpdateDegreeUniversityDto extends PartialType(CreateDegreeUniversityDto) {}
