/**
 * Reference data that ships with the application under test (Juice Shop seeds
 * its catalog on start-up). Kept in one place so a version bump of the app
 * only requires updating this file.
 */
export const knownProducts = {
  appleJuice: { id: 1, name: 'Apple Juice (1000ml)' },
  bananaJuice: { id: 6, name: 'Banana Juice (1000ml)' },
} as const;

export const searchTerms = {
  matching: 'juice',
  noMatch: 'no-such-product-xyz',
} as const;
