import { IsNotEmpty } from 'class-validator';

export class CreateStreamSemDto {
  @IsNotEmpty()
  streamId: string;

  @IsNotEmpty()
  semesterId: string;
}
