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
import { CitiesService } from './cities.service';
import { CreateCityDTO, DeleteCityDTO } from './cities.dto';

@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get()
  async getCities(@Req() _: Request, @Res() response: Response) {
    return await this.citiesService.getCities(response);
  }
  @Get(':title')
  async searchCities(
    @Param() title: string,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.citiesService.searchCities(title, response);
  }

  @Post()
  async addCities(
    @Body() data: CreateCityDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.citiesService.addCity(data, response);
  }

  @Put()
  async putCities(
    @Body() data: CreateCityDTO & DeleteCityDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.citiesService.updateCity(data, response);
  }

  @Delete()
  async addDelete(
    @Body() data: DeleteCityDTO,
    @Req() _: Request,
    @Res() response: Response,
  ) {
    return await this.citiesService.deleteCity(data, response);
  }
}
