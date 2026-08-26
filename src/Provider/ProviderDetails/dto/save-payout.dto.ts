import {
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class SavePayoutDto {
  @IsString()
  @IsNotEmpty()
  accountHolderName!: string;

  @IsString()
  @IsNotEmpty()
  bankName!: string;

  @IsString()
  @IsNotEmpty()
  accountNumber!: string;

  @IsString()
  @IsNotEmpty()
  ifscCode!: string;
}