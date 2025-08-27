import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import {
  OrderDto,
  PaymentPaginationDto,
  SavePaymentDto,
} from './dto/create-payment-history.dto';
import { UpdatePaymentHistoryDto } from './dto/update-payment-history.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PaymentHistory } from './entities/payment-history.entity';
import { Repository } from 'typeorm';
import { Account } from 'src/account/entities/account.entity';
import { instance } from 'src/utils/razor-pay.utils';
import { PaymentStatus } from 'src/enum';

@Injectable()
export class PaymentHistoryService {
  constructor(
    @InjectRepository(PaymentHistory)
    private readonly repo: Repository<PaymentHistory>,
    @InjectRepository(Account)
    private readonly acRepo: Repository<Account>,
  ) {}

  async createOrder(dto: OrderDto, accountId: string) {
    const findEmail = await this.acRepo.findOne({ where: { id: accountId } });
    if (!findEmail) {
      throw new NotFoundException('Account not found!');
    }
    const options = {
      amount: +dto.amount * 100,
      currency: 'INR',
      receipt: findEmail.email,
      payment_capture: '0',
      notes: {
        accountId,
      },
    };
    try {
      const payload = await instance().orders.create(options);
      if (payload.status === 'created') {
        return payload;
      } else {
        throw new NotAcceptableException(
          'Try after some time or user other payment methods!',
        );
      }
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(
        'Failed to create order with Razorpay.',
      );
    }
  }

  async savePayment(dto: SavePaymentDto, accountId: string) {
    const check = await this.repo.findOne({
      where: {
        paymentId: dto.paymentId,
        signature: dto.signature,
        orderId: dto.orderId,
      },
    });
    if (check) {
      throw new ConflictException('Please make a new payment!');
    }
    const findHr = await this.acRepo.findOne({ where: { id: accountId } });
    if (!findHr) {
      throw new NotFoundException('Hr account not found!');
    }
    const transactionId = Math.floor(1000000000 + Math.random() * 9000000000);
    dto.transactionId = transactionId.toString();
    dto.invoiceNumber = '#' + Date.now().toString();

    if (dto.status == 'Success') {
      // this.nodeMailerService.userPaymentSuccess();

      const obj = Object.assign({
        orderId: dto.orderId,
        signature: dto.signature,
        paymentId: dto.paymentId,
        accountId: accountId,
        transactionId: dto.transactionId,
        invoiceNumber: dto.invoiceNumber,
        amount: dto.amount,
        status: PaymentStatus.COMPLETED,
      });
      const payment = await this.repo.save(obj);

      //***Update coin***//

      return payment;
    } else {
      throw new ConflictException('Payment failed!');
    }
  }

  async findAll(dto: PaymentPaginationDto, accountId: string) {
    const query = await this.repo
      .createQueryBuilder('paymentHistory')
      .where('paymentHistory.accountId = :accountId', {
        accountId: accountId,
      });
    const [result, total] = await query
      .orderBy({ 'paymentHistory.createdAt': 'DESC' })
      .take(dto.limit)
      .skip(dto.offset)
      .getManyAndCount();
    return { result, total };
  }

  async findOne(id: string) {
    const result = await this.repo
      .createQueryBuilder('paymentHistory')
      .leftJoinAndSelect('paymentHistory.account', 'account')
      .leftJoinAndSelect('account.companyDetail', 'companyDetail')
      .select([
        'paymentHistory.id',
        'paymentHistory.transactionId',
        'paymentHistory.invoiceNumber',
        'paymentHistory.orderId',
        'paymentHistory.signature',
        'paymentHistory.paymentId',
        'paymentHistory.amount',
        'paymentHistory.status',
        'paymentHistory.planName',
        'paymentHistory.purchasedCoin',
        'paymentHistory.createdAt',

        'account.id',
        'account.email',

        'companyDetail.id',
        'companyDetail.name',
        'companyDetail.companyName',
        'companyDetail.mobileNumber',
        'companyDetail.address',
        'companyDetail.designation',
      ])
      .where('paymentHistory.id = :id', { id: id })
      .getOne();

    return result;
  }
}
