import { IsEnum, IsNotEmpty, IsObject, IsString } from 'class-validator';

export enum PaymentBookingType {
  BOARDING = 'BOARDING',
  GROOMING = 'GROOMING',
  WALKING = 'WALKING',
  SITTING = 'SITTING',
}

export class VerifyPaymentDto {
  @IsString()
  @IsNotEmpty()
  razorpay_order_id!: string;

  @IsString()
  @IsNotEmpty()
  razorpay_payment_id!: string;

  @IsString()
  @IsNotEmpty()
  razorpay_signature!: string;

  @IsEnum(PaymentBookingType)
  bookingType!: PaymentBookingType;

  @IsObject()
  bookingData!: Record<string, any>;
}
