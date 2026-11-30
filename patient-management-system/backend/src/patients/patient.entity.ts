import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Bill } from '../bills/bill.entity';

@Entity('patients')
export class Patient {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'int' })
  age: number;

  @Column({ length: 10 })
  gender: string;

  @Column({ length: 15 })
  phone: string;

  @Column({ unique: true, length: 150 })
  email: string;

  @Column({ type: 'text' })
  address: string;

  @OneToMany(() => Bill, (bill) => bill.patient)
  bills: Bill[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}