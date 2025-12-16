/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCityDTO {
  @IsString({ message: 'title must be a string' })
  @IsNotEmpty({ message: 'title is required' })
  @MinLength(2, { message: 'title must be at least 2 characters' })
  @MaxLength(50, { message: 'title cannot exceed 50 characters' })
  title: string;
}

export class DeleteCityDTO {
  @IsNumber()
  @IsNotEmpty({ message: 'id is required' })
  id?: number;
}
