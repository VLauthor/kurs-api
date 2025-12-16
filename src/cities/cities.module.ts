import { Module } from '@nestjs/common';
import { CitiesController } from './cities.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { CitiesService } from './cities.service';

@Module({
  controllers: [CitiesController],
  providers: [CitiesService, PrismaService],
})
export class CitiesModule {}
