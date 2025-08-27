import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Res,
} from '@nestjs/common';
import { PaymentHistoryService } from './payment-history.service';
import {
  OrderDto,
  PaymentPaginationDto,
  SavePaymentDto,
} from './dto/create-payment-history.dto';
import { UpdatePaymentHistoryDto } from './dto/update-payment-history.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/enum';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { Account } from 'src/account/entities/account.entity';
import { Response } from 'express';
import { createInvoice } from 'src/utils/invoice.utils';

@Controller('payment-history')
export class PaymentHistoryController {
  constructor(private readonly paymentHistoryService: PaymentHistoryService) {}

  @Post('create-order')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  createOrder(@Body() dto: OrderDto, @CurrentUser() user: Account) {
    return this.paymentHistoryService.createOrder(dto, user.id);
  }

  @Post('save-payment')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  async savePayment(@Body() dto: SavePaymentDto, @CurrentUser() user: Account) {
    return this.paymentHistoryService.savePayment(dto, user.id);
  }

  @Get('list')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  findAll(@Query() dto: PaymentPaginationDto, @CurrentUser() user: Account) {
    return this.paymentHistoryService.findAll(dto, user.id);
  }

  @Get('invoice/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  async invoice(@Param('id') id: string, @Res() res: Response) {
    const details = await this.paymentHistoryService.findOne(id);
    const invoice = {
      // transactionId: details.transactionId,
      invoiceNumber: details.invoiceNumber,
      total: details.amount,
      // status: details.status,
      planName: details.planName,
      purchasedCoin: details.purchasedCoin,
      paymentDate: details.createdAt,
      // email: details.account['email'],
      buyerNamer: details.account['companyDetail']['0']['name'],
      // mobileNumber: details.account['companyDetail']['0']['mobileNumber'],
      businessName: details.account['companyDetail']['0']['companyName'],
      address: details.account['companyDetail']['0']['address'],
      designation: details.account['companyDetail']['0']['designation'],
    };
    const pdf = await createInvoice(invoice);
    const name = Date.now().toString() + `-invoice_${invoice.buyerNamer}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.set('Content-Disposition', `attachment; filename="${name}"`);
    pdf.pipe(res);
    pdf.end();
  }
}
