import { test, expect, covers } from '@src/fixtures';
import { parse } from '@src/api/clients/base-client';
import { productListSchema, reviewListSchema } from '@src/api/schemas/product.schema';
import { knownProducts, searchTerms } from '@src/data/catalog';

test.describe('Catalog API', () => {
  test(
    'lists the product catalog following the contract',
    { tag: ['@smoke'], annotation: covers('CAT-01') },
    async ({ productsApi }) => {
      const response = await productsApi.list();

      expect(response.status()).toBe(200);
      const { data } = await parse(response, productListSchema);
      expect(data.length).toBeGreaterThan(0);
      expect(data.map((p) => p.name)).toContain(knownProducts.appleJuice.name);
      expect(new Set(data.map((p) => p.id)).size, 'product ids must be unique').toBe(data.length);
    },
  );

  test(
    'search returns only products matching the term',
    { annotation: covers('CAT-02') },
    async ({ productsApi }) => {
      const term = searchTerms.matching;

      const { data } = await parse(await productsApi.search(term), productListSchema);

      expect(data.length).toBeGreaterThan(0);
      for (const product of data) {
        expect(`${product.name} ${product.description}`.toLowerCase()).toContain(term);
      }
    },
  );

  test(
    'search with no match returns an empty list',
    { annotation: covers('CAT-03') },
    async ({ productsApi }) => {
      const response = await productsApi.search(searchTerms.noMatch);

      expect(response.status()).toBe(200);
      const { data } = await parse(response, productListSchema);
      expect(data).toEqual([]);
    },
  );

  test(
    'exposes reviews of a product',
    { annotation: covers('CAT-04') },
    async ({ productsApi }) => {
      const productId = knownProducts.appleJuice.id;

      const { data } = await parse(await productsApi.reviews(productId), reviewListSchema);

      for (const review of data) expect(review.product).toBe(productId);
    },
  );
});
