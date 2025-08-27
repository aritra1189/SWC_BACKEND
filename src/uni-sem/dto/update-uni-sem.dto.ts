import { PartialType } from '@nestjs/swagger';
import { CreateUniSemDto } from './create-uni-sem.dto';

export class UpdateUniSemDto extends PartialType(CreateUniSemDto) {}
