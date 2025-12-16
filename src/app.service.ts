import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}
  async getHello() {
    await this.prisma.$connect();
    const tables = await this.prisma.$queryRaw`
        SELECT 
    table_schema,
    table_name
FROM information_schema.tables 
where table_schema ilike 'public'
      `;

    return 'this.prisma.restaurants.count()';
  }
}
