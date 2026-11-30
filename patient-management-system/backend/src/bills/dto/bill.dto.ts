import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, IsNumber, IsPositive, Min } from 'class-validator';

export class CreateBillDto {
  @IsInt({ message: 'Patient is required' })
  @Min(1, { message: 'Patient is required' })
  patientId: number;

  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid bill amount' })
  @IsPositive({ message: 'Bill amount must be greater than 0' })
  amount: number;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Invalid tax amount' })
  @Min(0, { message: 'Tax cannot be negative' })
  tax: number;
}

export class UpdateBillDto extends PartialType(CreateBillDto) {}