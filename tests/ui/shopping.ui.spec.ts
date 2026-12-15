import { test, expect, covers } from '@src/fixtures';
import { knownProducts, searchTerms } from '@src/data/catalog';

test.describe('Shopping UI', () => {
  test(
    'search narrows the product list to matching items',
    { tag: ['@smoke'], annotation: covers('CAT-02') },
    async ({ searchPage }) => {
      await searchPage.goto();
      const allCount = await searchPage.productCards.count();

      await searchPage.header.search('banana');

      await expect(searchPage.productCard(knownProducts.bananaJuice.name)).toBeVisible();
      await expect(searchPage.productCards).not.toHaveCount(allCount);
      for (const name of await searchPage.productNames().allTextContents()) {
        expect(name.toLowerCase()).toContain('banana');
      }
    },
  );

  test(
    'search with no match shows no products',
    { annotation: covers('CAT-03') },
    async ({ searchPage, page }) => {
      await searchPage.goto();

      await searchPage.header.search(searchTerms.noMatch);

      await expect(page.getByText('No results found')).toBeVisible();
      await expect(searchPage.productCards).toHaveCount(0);
    },
  );

  test(
    'a product added from the catalog appears in the basket',
    { tag: ['@smoke'], annotation: covers('BSK-02') },
    async ({ authenticatedPage, searchPage, basketPage, session }) => {
      const product = knownProducts.appleJuice;
      await searchPage.goto();

      await searchPage.addToBasket(product.name);

      await expect(
        authenticatedPage.getByText(`Placed ${product.name} into basket.`),
      ).toBeVisible();
      await expect(searchPage.header.basketButton).toContainText('1');
      await basketPage.goto();
      await expect(basketPage.heading).toContainText(session.user.email);
      await expect(basketPage.item(product.name)).toBeVisible();
      await expect(basketPage.totalPrice).toContainText('1.99');
    },
  );

  test(
    'a product removed in the basket page disappears from the basket',
    { annotation: covers('BSK-04') },
    async ({ authenticatedPage, basketApi, basketPage, session }) => {
      const product = knownProducts.bananaJuice;
      await basketApi.addItem(session.basketId, product.id, 1); // arrange via API, act via UI
      await basketPage.goto();
      await expect(basketPage.item(product.name)).toBeVisible();

      await basketPage.item(product.name).getByRole('button').last().click();

      await expect(basketPage.items).toHaveCount(0);
      await expect(authenticatedPage.getByText('Total Price: 0¤')).toBeVisible();
    },
  );
});
