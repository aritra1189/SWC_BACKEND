import { IsNotEmpty } from 'class-validator';

export class UpdateUniversityDto {
  @IsNotEmpty()
  name: string;
}
