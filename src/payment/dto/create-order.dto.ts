// create-order.dto.ts

import { IsNumber } from 'class-validator';

export class CreateOrderDto {
  @IsNumber()
  amount!: number;
}
