import { PartialType } from '@nestjs/swagger';
import { CreateStreamSemDto } from './create-stream-sem.dto';

export class UpdateStreamSemDto extends PartialType(CreateStreamSemDto) {}
