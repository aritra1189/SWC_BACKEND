import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { PurchaseType } from '../../enum';

export class PurchaseDto {
  @IsNotEmpty()
  @IsEnum(PurchaseType)
  purchaseType: PurchaseType;

  @IsNotEmpty()
  @IsString()
  itemId: string;
}

export class VerifyPaymentDto {
  @IsNotEmpty()
  @IsString()
  purchaseId: string;

  @IsNotEmpty()
  @IsString()
  razorpay_order_id: string;

  @IsNotEmpty()
  @IsString()
  razorpay_payment_id: string;

  @IsNotEmpty()
  @IsString()
  razorpay_signature: string;
}