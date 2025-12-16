import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { Request, Response } from 'express';
import {
  CreateReviewsDTO,
  DeleteReviewsDTO,
  UpdateReviewsDTO,
} from './reviews.dto';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get(':restid')
  async getReviews(
    @Param('restid') restId: string,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.reviewsService.getReviews(restId, response);
  }

  @Post()
  async addReviews(
    @Body() data: CreateReviewsDTO,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    return await this.reviewsService.addReviews(data, request, response);
  }

  @Put()
  async updateReviews(
    @Body() data: UpdateReviewsDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.reviewsService.updateReviews(data, response);
  }

  @Delete()
  async deleteReviews(
    @Body() data: DeleteReviewsDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.reviewsService.deleteReviews(data, response);
  }
}
