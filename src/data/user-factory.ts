import { faker } from '@faker-js/faker';
import { randomUUID } from 'node:crypto';

export interface NewUser {
  email: string;
  password: string;
  securityQuestionId: number;
  securityAnswer: string;
}

/**
 * Builds a synthetic, unique user. Every test gets its own user, so tests
 * never share state and can run in parallel in any order.
 *
 * Emails use the reserved `.test` TLD (RFC 2606): they can never belong to a
 * real person.
 */
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const unique = randomUUID().slice(0, 8);
  return {
    email: `${faker.internet
      .username()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')}.${unique}@example.test`,
    password: `${faker.internet.password({ length: 12 })}A1!`,
    securityQuestionId: 1,
    securityAnswer: faker.color.human(),
    ...overrides,
  };
}
