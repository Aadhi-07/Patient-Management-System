import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Patient } from '../patients/patient.entity';
import { Bill } from '../bills/bill.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Patient, Bill])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}