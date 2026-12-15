import { z } from 'zod';
import { envelope } from './common';
import { productSchema } from './product.schema';

export const basketItemSchema = z.object({
  id: z.number().int().positive(),
  ProductId: z.number().int().positive(),
  BasketId: z.union([z.number(), z.string()]).transform(Number),
  quantity: z.number().int().positive(),
});

export const basketItemResponseSchema = envelope(basketItemSchema);

export const basketSchema = envelope(
  z.object({
    id: z.number().int().positive(),
    UserId: z.number().int().positive(),
    Products: z.array(
      productSchema.extend({
        BasketItem: z.object({ id: z.number().int(), quantity: z.number().int() }),
      }),
    ),
  }),
);

export type BasketItem = z.infer<typeof basketItemSchema>;
export type Basket = z.infer<typeof basketSchema>['data'];
