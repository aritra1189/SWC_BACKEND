import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Account } from '../account/entities/account.entity';
import { PurchaseDto, VerifyPaymentDto } from './dto/payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('purchase')
  @UseGuards(AuthGuard('jwt'))
  async purchase(
    @Body() dto: PurchaseDto,
    @CurrentUser() user: Account
  ) {
    return this.paymentService.initiatePurchase(dto.purchaseType, dto.itemId, user.id);
  }

  @Post('verify')
  @UseGuards(AuthGuard('jwt'))
  async verifyPayment(
    @Body() dto: VerifyPaymentDto,
    @CurrentUser() user: Account
  ) {
    return this.paymentService.verifyAndComplete(dto, user.id);
  }
}