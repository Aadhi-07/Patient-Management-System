import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as crypto from 'crypto';
import Razorpay from 'razorpay';
import { Payment } from './payment.entity';
import { Bill } from '../bills/bill.entity';
import { PaymentStatus } from '../common/enums';
import { PaymentStatusDto, VerifyPaymentDto } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
  private razorpay: Razorpay;
  private keyId: string;
  private keySecret: string;

  constructor(
    config: ConfigService,
    private dataSource: DataSource,
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    @InjectRepository(Bill) private billRepo: Repository<Bill>,
  ) {
    this.keyId = config.get<string>('RAZORPAY_KEY_ID')!;
    this.keySecret = config.get<string>('RAZORPAY_KEY_SECRET')!;
    this.razorpay = new Razorpay({ key_id: this.keyId, key_secret: this.keySecret });
  }

  // Step 1: validate bill -> create Razorpay order -> store Payment (Pending)
  async createOrder(billId: number) {
    const bill = await this.billRepo.findOne({ where: { id: billId } });
    if (!bill) throw new NotFoundException('Bill not found');
    if (bill.paymentStatus === PaymentStatus.PAID) throw new BadRequestException('Bill is already paid');
    if (!bill.totalAmount || bill.totalAmount <= 0) throw new BadRequestException('Invalid bill amount');

    let order: { id: string; amount: number | string; currency: string };
    try {
      order = await this.razorpay.orders.create({
        amount: Math.round(bill.totalAmount * 100), // paise
        currency: 'INR',
        receipt: `bill_${bill.id}_${Date.now()}`,
      });
    } catch (err) {
      console.error('Razorpay order error:', err);
      throw new BadGatewayException('Failed to create Razorpay order. Please try again.');
    }

    const payment = await this.paymentRepo.save(
      this.paymentRepo.create({
        billId: bill.id,
        razorpayOrderId: order.id,
        amount: bill.totalAmount,
        paymentStatus: PaymentStatus.PENDING,
      }),
    );
    await this.billRepo.update(bill.id, { paymentStatus: PaymentStatus.PENDING });

    return {
      paymentId: payment.id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: this.keyId, // public key only, secret never leaves backend
    };
  }

  // Step 2: verify signature -> update payment + bill in ONE transaction
  async verifyPayment(dto: VerifyPaymentDto) {
    const payment = await this.paymentRepo.findOne({ where: { razorpayOrderId: dto.razorpay_order_id } });
    if (!payment) throw new NotFoundException('Payment order not found');
    if (payment.paymentStatus === PaymentStatus.PAID) return payment; // idempotent

    const expected = crypto
      .createHmac('sha256', this.keySecret)
      .update(`${dto.razorpay_order_id}|${dto.razorpay_payment_id}`)
      .digest('hex');

    const valid =
      expected.length === dto.razorpay_signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(dto.razorpay_signature));

    if (!valid) {
      await this.markStatus(payment, PaymentStatus.FAILED);
      throw new BadRequestException('Invalid payment signature. Payment verification failed.');
    }

    await this.dataSource.transaction(async (manager) => {
      await manager.update(Payment, payment.id, {
        razorpayPaymentId: dto.razorpay_payment_id,
        razorpaySignature: dto.razorpay_signature,
        paymentStatus: PaymentStatus.PAID,
      });
      await manager.update(Bill, payment.billId, { paymentStatus: PaymentStatus.PAID });
    });

    return this.findOne(payment.id);
  }

  // Called by frontend when checkout is dismissed (Cancelled) or payment.failed fires (Failed)
  async reportStatus(dto: PaymentStatusDto) {
    const payment = await this.paymentRepo.findOne({ where: { razorpayOrderId: dto.razorpay_order_id } });
    if (!payment) throw new NotFoundException('Payment order not found');
    if (payment.paymentStatus === PaymentStatus.PAID) return payment; // never downgrade a paid payment
    await this.markStatus(
      payment,
      dto.status === 'Failed' ? PaymentStatus.FAILED : PaymentStatus.CANCELLED,
    );
    return this.findOne(payment.id);
  }

  findAll() {
    return this.paymentRepo.find({
      relations: ['bill', 'bill.patient'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: ['bill', 'bill.patient'],
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  private async markStatus(payment: Payment, status: PaymentStatus) {
    await this.dataSource.transaction(async (manager) => {
      await manager.update(Payment, payment.id, { paymentStatus: status });
      await manager.update(Bill, payment.billId, { paymentStatus: status });
    });
  }
}