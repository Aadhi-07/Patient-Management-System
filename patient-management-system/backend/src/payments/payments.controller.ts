import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { CreateOrderDto, PaymentStatusDto, VerifyPaymentDto } from './dto/payment.dto';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private service: PaymentsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post('order')
  createOrder(@Body() dto: CreateOrderDto) {
    return this.service.createOrder(dto.billId);
  }

  @Post('verify')
  @HttpCode(200)
  verify(@Body() dto: VerifyPaymentDto) {
    return this.service.verifyPayment(dto);
  }

  @Post('status')
  @HttpCode(200)
  reportStatus(@Body() dto: PaymentStatusDto) {
    return this.service.reportStatus(dto);
  }

  // keep this LAST so it doesn't swallow the routes above
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }
}