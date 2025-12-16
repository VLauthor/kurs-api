export class CreateRestaurantsDTO {
  title: string;
  description: string;
  city_id: number;
}

export class UpdateRestaurantsDTO {
  id: number;
  title: string;
  description: string;
  city_id: number;
}

export class DeleteRestaurantsDTO {
  id: number;
  city_id: number;
}
