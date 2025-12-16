import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCityDTO, DeleteCityDTO } from './cities.dto';

@Injectable()
export class CitiesService {
  constructor(private readonly prisma: PrismaService) {}
  public getCities = async (response: Response) => {
    const data = await this.prisma.cities.findMany({
      select: {
        id: true,
        title: true,
        restaurants: { select: { title: true } },
      },
    });
    return response.status(HttpStatus.OK).json(data);
  };

  public searchCities = async (title: any, response: Response) => {
    const data = await this.prisma.cities.findMany({
      where: {
        title: {
          contains: title.title,
          mode: 'insensitive',
        },
      },
      select: {
        id: true,
        title: true,
        restaurants: { select: { title: true } },
      },
    });
    return response.status(HttpStatus.OK).json(data);
  };

  public addCity = async (data: CreateCityDTO, response: Response) => {
    if (!data.title) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    await this.prisma.cities.create({ data });
    const newData = await this.prisma.cities.findMany();

    return response.status(HttpStatus.CREATED).json(newData);
  };

  public updateCity = async (
    data: CreateCityDTO & DeleteCityDTO,
    response: Response,
  ) => {
    if (typeof data?.id != 'number' || typeof data.title != 'string') {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    await this.prisma.cities.update({
      where: { id: data.id },
      data: { title: data.title },
    });
    const newData = await this.prisma.cities.findMany();

    return response.status(HttpStatus.OK).json(newData);
  };

  public deleteCity = async (data: DeleteCityDTO, response: Response) => {
    if (typeof data?.id != 'number') {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const restaurants = await this.prisma.restaurants.findMany({
      where: { city_id: data.id },
    });
    if (restaurants.length > 0) {
      for (const restauran of restaurants) {
        await this.prisma.reviews.deleteMany({
          where: { restaurants_id: restauran.id },
        });
        await this.prisma.restaurants.delete({ where: { id: restauran.id } });
      }
    }
    await this.prisma.cities.delete({ where: { id: data.id } });
    const newData = await this.prisma.cities.findMany();

    return response.status(HttpStatus.OK).json(newData);
  };
}
