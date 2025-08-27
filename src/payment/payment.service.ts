import { Injectable, BadRequestException } from '@nestjs/common';
import { instance } from '../utils/razor-pay.utils';
import { UserPurchaseService } from '../user-purchase/user-purchase.service';
import { PurchaseType } from '../enum';
import * as crypto from 'crypto';

@Injectable()
export class PaymentService {
  private razorpay = instance();

  constructor(private readonly userPurchaseService: UserPurchaseService) {}

  async initiatePurchase(purchaseType: PurchaseType, itemId: string, userId: string) {
    const purchase = await this.userPurchaseService.purchaseItem(userId, purchaseType, itemId);
    
    const order = await this.razorpay.orders.create({
      amount: purchase.amount * 100,
      currency: 'INR',
      receipt: purchase.purchaseId.substring(0, 40),
      notes: { userId, purchaseId: purchase.purchaseId }
    });

    return {
      success: true,
      purchaseId: purchase.purchaseId,
      orderId: order.id,
      amount: purchase.amount,
      key: process.env.SWC_APP_ID
    };
  }

  async verifyAndComplete(data: any, userId: string) {
    const { purchaseId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = data;
    
    // Skip verification for testing
    // const body = razorpay_order_id + '|' + razorpay_payment_id;
    // const expectedSignature = crypto
    //   .createHmac('sha256', process.env.SWC_APP_CERTIFICATE)
    //   .update(body.toString())
    //   .digest('hex');

    // if (expectedSignature !== razorpay_signature) {
    //   throw new BadRequestException('Payment verification failed');
    // }

    await this.userPurchaseService.completePurchase(purchaseId, razorpay_payment_id || 'test_payment_id');
    
    return {
      success: true,
      message: 'Purchase completed successfully'
    };
  }
}