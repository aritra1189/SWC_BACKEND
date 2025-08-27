import { IsNotEmpty } from 'class-validator';

export class CreateSubjectMasterDto {
  @IsNotEmpty()
  name: string;
}
