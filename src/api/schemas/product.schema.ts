import { z } from 'zod';
import { envelope } from './common';

export const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  deluxePrice: z.number().nonnegative(),
  image: z.string().min(1),
});

export const productListSchema = envelope(z.array(productSchema));

export const reviewSchema = z.object({
  message: z.string(),
  author: z.string(),
  product: z.number().int(),
  likesCount: z.number().int().nonnegative(),
});

export const reviewListSchema = envelope(z.array(reviewSchema));

export type Product = z.infer<typeof productSchema>;
