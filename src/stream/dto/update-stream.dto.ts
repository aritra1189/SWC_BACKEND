import { IsNotEmpty } from 'class-validator';

export class UpdateStreamDto {
  @IsNotEmpty()
  name: string;
}
