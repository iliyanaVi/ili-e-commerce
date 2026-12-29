export interface Product {
  id: number;
  thumbnail: string;
  category: string;
  title: string;
  price: number;
  description?: string;
  rating?: number;
  brand?: string;
  stock?: number;
  discountPercentage?: number;
  images?: string[];
  reviews?: {
    rating: number;
    comment: string;
    name?: string;
    reviewerName?: string;
    reviewerEmail?: string;
  }[];
}
