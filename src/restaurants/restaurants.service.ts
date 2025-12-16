import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Response } from 'express';
import {
  CreateRestaurantsDTO,
  DeleteRestaurantsDTO,
  UpdateRestaurantsDTO,
} from './restaurants.dto';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  public getRestById = async (params: { id: number }, response: Response) => {
    const newId = Number(params.id);
    if (isNaN(newId)) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const data = await this.prisma.restaurants.findUnique({
      select: {
        id: true,
        title: true,
        description: true,
        city_id: false,
        cities: { select: { title: true, id: true } },
        reviews: {
          select: {
            id: true,
            rating: true,
            title: true,
            description: true,
            user: {
              select: { id: true, lastName: true, firstName: true },
            },
          },
        },
      },
      where: { id: newId },
    });
    if (!data) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }

    let ratingSum: number = 0;
    let ratingCount: number = 0;
    data.reviews.forEach((item) => {
      ratingSum = ratingSum + item.rating;
      ratingCount++;
    });
    return response.status(HttpStatus.OK).json({
      ...data,
      rating: Number(ratingSum / ratingCount || 0).toFixed(1),
      ratingCount: ratingCount,
    });
  };

  public getRest = async (
    id: string | number | { id: number },
    response: Response,
  ) => {
    const newId = typeof id == 'object' ? Number(id.id) : Number(id);
    if (isNaN(newId)) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const data = await this.prisma.restaurants.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        city_id: false,
        cities: { select: { title: true, id: true } },
        reviews: { select: { rating: true } },
      },
      where: { city_id: newId },
    });
    const fullData = data.map((item) => {
      let ratingSum: number = 0;
      let ratingCount: number = 0;
      item.reviews.forEach((item) => {
        ratingSum = ratingSum + item.rating;
        ratingCount++;
      });
      return {
        ...item,
        reviews: undefined,
        rating: Number(ratingSum / ratingCount || 0).toFixed(1),
        ratingCount: ratingCount,
      };
    });
    return response.status(HttpStatus.OK).json(fullData);
  };

  public getRestAll = async (response: Response) => {
    const data = await this.prisma.restaurants.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        city_id: false,
        cities: { select: { title: true, id: true } },
        reviews: { select: { rating: true } },
      },
    });
    const fullData = data.map((item) => {
      let ratingSum: number = 0;
      let ratingCount: number = 0;
      item.reviews.forEach((item) => {
        ratingSum = ratingSum + item.rating;
        ratingCount++;
      });
      return {
        ...item,
        reviews: undefined,
        rating: Number(ratingSum / ratingCount || 0).toFixed(1),
        ratingCount: ratingCount,
      };
    });
    return response.status(HttpStatus.OK).json(fullData);
  };

  public searchRest = async (
    data: { id: number; title: string },
    response: Response,
  ) => {
    const newId = Number(data.id);
    if (isNaN(newId)) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }

    const result = await this.prisma.restaurants.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        city_id: false,
        cities: { select: { title: true, id: true } },
        reviews: { select: { rating: true } },
      },
      where: {
        city_id: newId,
        title: {
          mode: 'insensitive',
          contains: data.title,
        },
      },
    });
    const fullData = result.map((item) => {
      let ratingSum: number = 0;
      let ratingCount: number = 0;
      item.reviews.forEach((item) => {
        ratingSum = ratingSum + item.rating;
        ratingCount++;
      });
      return {
        ...item,
        reviews: undefined,
        rating: Number(ratingSum / ratingCount || 0).toFixed(1),
        ratingCount: ratingCount,
      };
    });
    return response.status(HttpStatus.OK).json(fullData);
  };

  public createRest = async (
    data: CreateRestaurantsDTO,
    response: Response,
  ) => {
    const { title, description, city_id } = data;
    if (!title || !description || !city_id) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const cityCheck = await this.prisma.cities.count({
      where: { id: city_id },
    });
    if (cityCheck === 0) {
      const error = new BadRequestException('Город не найден');
      return response.status(error.getStatus()).json(error.getResponse());
    } else
      await this.prisma.restaurants.create({
        data: {
          title,
          description,
          city_id,
        },
      });
    return await this.getRest(city_id, response);
  };

  public updateRest = async (
    data: UpdateRestaurantsDTO,
    response: Response,
  ) => {
    const { id, title, description, city_id } = data;
    if (!id || !title || !description || !city_id) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const cityCheck = await this.prisma.cities.count({
      where: { id: city_id },
    });
    if (cityCheck === 0) {
      const error = new BadRequestException('Город не найден');
      return response.status(error.getStatus()).json(error.getResponse());
    } else
      await this.prisma.restaurants.update({
        where: { id },
        data: {
          title,
          description,
          city_id,
        },
      });
    return await this.getRest(city_id, response);
  };

  public deleteRest = async (
    data: DeleteRestaurantsDTO,
    response: Response,
  ) => {
    const { id, city_id } = data;
    if (!id) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }

    const rest = await this.prisma.restaurants.findUnique({ where: { id } });
    if (!rest) {
      if (city_id) return await this.getRest(city_id, response);
      return response.status(HttpStatus.OK).send('seccses');
    }
    await this.prisma.reviews.deleteMany({
      where: { restaurants_id: rest.id },
    });
    await this.prisma.restaurants.delete({ where: { id } });
    if (city_id) return await this.getRest(city_id, response);
    return response.status(HttpStatus.OK).send('seccses');
  };
}
