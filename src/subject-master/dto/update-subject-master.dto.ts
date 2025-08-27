import { PartialType } from '@nestjs/swagger';
import { CreateSubjectMasterDto } from './create-subject-master.dto';

export class UpdateSubjectMasterDto extends PartialType(CreateSubjectMasterDto) {}
