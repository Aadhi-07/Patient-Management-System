import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bill } from './bill.entity';
import { CreateBillDto, UpdateBillDto } from './dto/bill.dto';
import { PatientsService } from '../patients/patients.service';
import { PaymentStatus } from '../common/enums';

const round2 = (n: number) => Math.round(n * 100) / 100;

@Injectable()
export class BillsService {
  constructor(
    @InjectRepository(Bill) private repo: Repository<Bill>,
    private patients: PatientsService,
  ) {}

  findAll() {
    return this.repo.find({ relations: ['patient'], order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const bill = await this.repo.findOne({
      where: { id },
      relations: ['patient', 'payments'],
      order: { payments: { createdAt: 'DESC' } },
    });
    if (!bill) throw new NotFoundException('Bill not found');
    return bill;
  }

  async create(dto: CreateBillDto) {
    await this.patients.findOne(dto.patientId); // throws "Patient not found"
    const bill = this.repo.create({
      ...dto,
      totalAmount: round2(dto.amount + dto.tax),
      paymentStatus: PaymentStatus.PENDING,
    });
    const saved = await this.repo.save(bill);
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateBillDto) {
    const bill = await this.findOne(id);
    if (bill.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Paid bills cannot be edited');
    }
    if (dto.patientId) await this.patients.findOne(dto.patientId);
    const amount = dto.amount ?? bill.amount;
    const tax = dto.tax ?? bill.tax;
    await this.repo.update(id, { ...dto, totalAmount: round2(amount + tax) });
    return this.findOne(id);
  }

  async remove(id: number) {
    const bill = await this.findOne(id);
    if (bill.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Paid bills cannot be deleted');
    }
    await this.repo.delete(id);
    return { message: 'Bill deleted successfully' };
  }
}