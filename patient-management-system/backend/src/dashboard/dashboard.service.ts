import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../patients/patient.entity';
import { Bill } from '../bills/bill.entity';
import { PaymentStatus } from '../common/enums';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Patient) private patients: Repository<Patient>,
    @InjectRepository(Bill) private bills: Repository<Bill>,
  ) {}

  async getStats() {
    const [totalPatients, recentPatients, totalBills, paid, pending] = await Promise.all([
      this.patients.count(),
      this.patients.find({ order: { createdAt: 'DESC' }, take: 5 }),
      this.bills.count(),
      this.sum('b.paymentStatus = :s', { s: PaymentStatus.PAID }),
      this.sum('b.paymentStatus != :s', { s: PaymentStatus.PAID }), // unpaid = pending/failed/cancelled
    ]);
    return { totalPatients, recentPatients, totalBills, totalPaid: paid, totalPending: pending };
  }

  private async sum(where: string, params: Record<string, any>) {
    const row = await this.bills
      .createQueryBuilder('b')
      .select('COALESCE(SUM(b.totalAmount), 0)', 'sum')
      .where(where, params)
      .getRawOne();
    return Number(row.sum);
  }
}