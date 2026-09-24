// dto/select-pet.dto.ts
import { IsEnum } from 'class-validator';

export enum PetType {
  DOG = 'DOG',
  CAT = 'CAT',
}

export class SelectPetDto {
  @IsEnum(PetType)
  petType!: PetType;
}
