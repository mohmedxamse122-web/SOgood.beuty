export type Review = {
  id: string;
  productId: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

/** Reviews start empty until real products are added. */
export const REVIEWS: Review[] = [];

export function reviewsFor(productId: string) {
  return REVIEWS.filter((r) => r.productId === productId);
}
