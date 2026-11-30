import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @IsInt({ message: 'billId is required' })
  @Min(1)
  billId: number;
}

export class VerifyPaymentDto {
  @IsNotEmpty() @IsString() razorpay_order_id: string;
  @IsNotEmpty() @IsString() razorpay_payment_id: string;
  @IsNotEmpty() @IsString() razorpay_signature: string;
}

export class PaymentStatusDto {
  @IsNotEmpty() @IsString() razorpay_order_id: string;

  @IsIn(['Failed', 'Cancelled'])
  status: 'Failed' | 'Cancelled';

  @IsOptional() @IsString() reason?: string;
}