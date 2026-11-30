import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './patient.entity';
import { CreatePatientDto, UpdatePatientDto } from './dto/patient.dto';

@Injectable()
export class PatientsService {
  constructor(@InjectRepository(Patient) private repo: Repository<Patient>) {}

  findAll(search?: string, gender?: string) {
    const qb = this.repo.createQueryBuilder('p').orderBy('p.createdAt', 'DESC');
    if (search) qb.andWhere('p.name ILIKE :search', { search: `%${search}%` });
    if (gender) qb.andWhere('p.gender = :gender', { gender });
    return qb.getMany();
  }

  async findOne(id: number) {
    const patient = await this.repo.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async create(dto: CreatePatientDto) {
    await this.assertEmailFree(dto.email);
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdatePatientDto) {
    const patient = await this.findOne(id);
    if (dto.email && dto.email !== patient.email) await this.assertEmailFree(dto.email);
    Object.assign(patient, dto);
    return this.repo.save(patient);
  }

  async remove(id: number) {
    const patient = await this.findOne(id);
    await this.repo.remove(patient); // bills + payments removed via FK cascade
    return { message: 'Patient deleted successfully' };
  }

  private async assertEmailFree(email: string) {
    if (await this.repo.findOne({ where: { email } })) {
      throw new ConflictException('A patient with this email already exists');
    }
  }
}