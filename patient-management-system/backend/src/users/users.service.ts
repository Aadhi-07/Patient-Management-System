import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  // Seeds a default admin user on first run
  async onModuleInit() {
    if ((await this.repo.count()) === 0) {
      await this.repo.save(
        this.repo.create({
          name: 'Admin',
          email: 'admin@example.com',
          password: await bcrypt.hash('Admin@123', 10),
        }),
      );
      console.log('Seeded user: admin@example.com / Admin@123');
    }
  }

  findByEmailWithPassword(email: string) {
    return this.repo.findOne({
      where: { email },
      select: ['id', 'name', 'email', 'password'],
    });
  }

  async create(name: string, email: string, password: string) {
    const user = this.repo.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
    });
    return this.repo.save(user);
  }
}