import { BadRequestException, HttpStatus, Injectable } from '@nestjs/common';
import { Request, Response } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateReviewsDTO,
  DeleteReviewsDTO,
  UpdateReviewsDTO,
} from './reviews.dto';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  public getReviews = async (restId: string | number, response: Response) => {
    const id = Number(restId);
    if (isNaN(id)) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    return response.status(HttpStatus.OK).json(
      await this.prisma.reviews.findMany({
        where: {
          restaurants_id: id,
        },
        select: {
          id: true,
          title: true,
          description: true,
          rating: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
    );
  };

  public addReviews = async (
    data: CreateReviewsDTO,
    request: Request,
    response: Response,
  ) => {
    const { title, description, rating, restaurants_id } = data;

    const user_id = this.authService.getUserIdByToken(request);
    if (
      !user_id ||
      !title ||
      !description ||
      !rating ||
      !restaurants_id ||
      rating > 10
    ) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    if (
      (await this.prisma.restaurants.count({
        where: { id: restaurants_id },
      })) === 0
    ) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    await this.prisma.reviews.create({
      data: { title, description, rating, restaurants_id, user_id },
    });
    return await this.getReviews(restaurants_id, response);
  };

  public updateReviews = async (data: UpdateReviewsDTO, response: Response) => {
    const { id, title, description, rating } = data;
    if (!id || !title || !description || !rating) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const reviews = await this.prisma.reviews.findUnique({ where: { id } });
    if (!reviews) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    await this.prisma.reviews.update({
      where: { id },
      data: { title, description, rating },
    });
    return await this.getReviews(reviews.restaurants_id, response);
  };

  public deleteReviews = async (data: DeleteReviewsDTO, response: Response) => {
    const { id } = data;
    if (!id) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    const reviews = await this.prisma.reviews.findUnique({ where: { id } });
    if (!reviews) {
      const error = new BadRequestException();
      return response.status(error.getStatus()).json(error.getResponse());
    }
    await this.prisma.reviews.delete({ where: { id: reviews.id } });
    return await this.getReviews(reviews.restaurants_id, response);
  };
}
