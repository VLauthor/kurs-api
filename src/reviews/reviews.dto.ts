export class CreateReviewsDTO {
  title: string;
  description: string;
  rating: number;
  restaurants_id: number;
}

export class DeleteReviewsDTO {
  id: number;
}

export class UpdateReviewsDTO {
  id: number;
  title: string;
  description: string;
  rating: number;
}
