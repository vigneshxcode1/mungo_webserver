// dto/select-breed.dto.ts
import { IsEnum, IsString, MinLength, MaxLength } from 'class-validator';
import { PetType } from './select-pet.dto';

export class SelectBreedDto {
  @IsEnum(PetType)
  petType!: PetType;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  breed!: string;
}
