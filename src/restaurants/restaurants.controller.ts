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
import { Response } from 'express';
import { RestaurantsService } from './restaurants.service';
import {
  CreateRestaurantsDTO,
  DeleteRestaurantsDTO,
  UpdateRestaurantsDTO,
} from './restaurants.dto';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private restaurantsService: RestaurantsService) {}

  @Get('id/:id')
  async getRestById(
    @Param() data: { id: number },
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.getRestById(data, response);
  }
  @Get('all')
  async getRestAll(@Req() _: Request, @Res() response: Response) {
    return await this.restaurantsService.getRestAll(response);
  }

  @Get(':id')
  async getRest(
    @Param() id: string,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.getRest(id, response);
  }
  @Get(':id/:title')
  async searchRest(
    @Param() data: { id: number; title: string },
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.searchRest(data, response);
  }

  @Post()
  async addRest(
    @Body() data: CreateRestaurantsDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.createRest(data, response);
  }

  @Put()
  async updateRest(
    @Body() data: UpdateRestaurantsDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.updateRest(data, response);
  }

  @Delete()
  async deleteRest(
    @Body() data: DeleteRestaurantsDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.restaurantsService.deleteRest(data, response);
  }
}
