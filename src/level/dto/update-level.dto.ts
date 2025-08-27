import { IsNotEmpty } from 'class-validator';

export class UpdateLevelDto {
  @IsNotEmpty()
  name: string;
}
