import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class BrowseWalkersDto {
  @IsOptional()
  @IsString()
  search?: string;

  /** e.g. "Dog" | "Cat" */
  @IsOptional()
  @IsString()
  petType?: string;

  /** e.g. "20-40kg" — must match one of acceptedSizes */
  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minRating?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsIn(['price_asc', 'price_desc', 'rating_desc', 'distance_asc'])
  sortBy?: string;
}
