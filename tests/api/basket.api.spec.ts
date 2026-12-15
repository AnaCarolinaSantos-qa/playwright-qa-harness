import { test, expect, covers } from '@src/fixtures';
import { parse } from '@src/api/clients/base-client';
import { BasketClient } from '@src/api/clients/basket-client';
import { basketItemResponseSchema, basketSchema } from '@src/api/schemas/basket.schema';
import { knownProducts } from '@src/data/catalog';

test.describe('Basket API', () => {
  test(
    'a new user starts with an empty basket',
    { annotation: covers('BSK-01') },
    async ({ basketApi, session }) => {
      const { data } = await parse(await basketApi.get(session.basketId), basketSchema);

      expect(data.UserId).toBe(session.userId);
      expect(data.Products).toEqual([]);
    },
  );

  test(
    'adds a product to the basket',
    { tag: ['@smoke'], annotation: covers('BSK-02') },
    async ({ basketApi, session }) => {
      const product = knownProducts.appleJuice;

      const added = await basketApi.addItem(session.basketId, product.id, 2);

      expect(added.status()).toBe(200);
      await parse(added, basketItemResponseSchema);
      const { data } = await parse(await basketApi.get(session.basketId), basketSchema);
      expect(data.Products).toHaveLength(1);
      expect(data.Products[0]).toMatchObject({ id: product.id, BasketItem: { quantity: 2 } });
    },
  );

  test(
    'changes the quantity of a basket item',
    { annotation: covers('BSK-03') },
    async ({ basketApi, session }) => {
      const item = await parse(
        await basketApi.addItem(session.basketId, knownProducts.bananaJuice.id, 1),
        basketItemResponseSchema,
      );

      const updated = await basketApi.updateItem(item.data.id, 3);

      expect(updated.status()).toBe(200);
      const { data } = await parse(await basketApi.get(session.basketId), basketSchema);
      expect(data.Products[0]?.BasketItem.quantity).toBe(3);
    },
  );

  test(
    'removes a product from the basket',
    { annotation: covers('BSK-04') },
    async ({ basketApi, session }) => {
      const item = await parse(
        await basketApi.addItem(session.basketId, knownProducts.appleJuice.id, 1),
        basketItemResponseSchema,
      );

      const removed = await basketApi.removeItem(item.data.id);

      expect(removed.status()).toBe(200);
      const { data } = await parse(await basketApi.get(session.basketId), basketSchema);
      expect(data.Products).toEqual([]);
    },
  );

  test(
    'rejects anonymous access to a basket',
    { tag: ['@smoke'], annotation: covers('SEC-01') },
    async ({ request, session }) => {
      const anonymous = new BasketClient(request);

      const response = await anonymous.get(session.basketId);

      expect(response.status()).toBe(401);
    },
  );
});
