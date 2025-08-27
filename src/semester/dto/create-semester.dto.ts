import { IsNotEmpty } from 'class-validator';

export class CreateSemesterDto {
  @IsNotEmpty()
  name: string;
}
