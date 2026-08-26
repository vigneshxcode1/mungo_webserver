// sitting-step1.dto.ts

import {
    IsString,
    IsOptional,
    IsInt,
    Min,
} from 'class-validator';

export class SittingStep1Dto {
    @IsString()
    serviceTitle!: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    yearsExperience?: number;
}