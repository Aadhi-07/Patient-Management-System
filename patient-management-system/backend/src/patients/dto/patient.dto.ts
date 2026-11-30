import { PartialType } from '@nestjs/mapped-types';
import { IsEmail, IsIn, IsInt, IsNotEmpty, Matches, Max, Min } from 'class-validator';

export class CreatePatientDto {
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  @IsInt({ message: 'Age must be a whole number' })
  @Min(0, { message: 'Invalid age' })
  @Max(120, { message: 'Invalid age' })
  age: number;

  @IsIn(['Male', 'Female', 'Other'], { message: 'Gender must be Male, Female or Other' })
  gender: string;

  @Matches(/^\d{10}$/, { message: 'Phone number must be 10 digits' })
  phone: string;

  @IsEmail({}, { message: 'Invalid email' })
  email: string;

  @IsNotEmpty({ message: 'Address is required' })
  address: string;
}

export class UpdatePatientDto extends PartialType(CreatePatientDto) {}