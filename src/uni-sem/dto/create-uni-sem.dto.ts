import { IsNotEmpty } from 'class-validator';

export class CreateUniSemDto {
  @IsNotEmpty()
  universityId: string;

  @IsNotEmpty()
  semesterId: string;
}
