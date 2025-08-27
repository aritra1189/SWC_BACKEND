import { IsNotEmpty } from 'class-validator';

export class UpdateDegreeDto {
  @IsNotEmpty()
  name: string;
}
