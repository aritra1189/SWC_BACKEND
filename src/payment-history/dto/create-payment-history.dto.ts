import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsPositive, Min, IsEmail, IsOptional, IsString, Max, MaxLength, MinLength } from "class-validator";
import { PaymentStatus } from "src/enum";

export class OrderDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @IsPositive()
  @Min(1)
  amount: number;
}

export class SavePaymentDto {
  @IsNotEmpty()
  planId: string;

  @IsOptional()
  transactionId: string;

  @IsOptional()
  invoiceNumber: string;

  @IsNotEmpty()
  @Type(() => Number)
  amount: number;

  @IsNotEmpty()
  status: string;

  @IsNotEmpty()
  orderId: string;

  @IsNotEmpty()
  paymentId: string;

  @IsNotEmpty()
  signature: string;
}

export class PaymentPaginationDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(10)
  @Max(100)
  limit: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  offset: number;

  @IsOptional()
  @IsString()
  @MinLength(0)
  @MaxLength(100)
  keyword: string;

  // @IsNotEmpty()
  // @IsEnum(PaymentStatus)
  // status: PaymentStatus;
}
