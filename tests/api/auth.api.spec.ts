import { test, expect, covers } from '@src/fixtures';
import { parse } from '@src/api/clients/base-client';
import { loginResponseSchema, registerResponseSchema } from '@src/api/schemas/user.schema';
import { buildUser } from '@src/data/user-factory';

test.describe('Authentication API', () => {
  test(
    'registers a new customer account',
    { tag: ['@smoke'], annotation: covers('AUTH-01') },
    async ({ usersApi }) => {
      const user = buildUser();

      const response = await usersApi.register(user);

      expect(response.status()).toBe(201);
      const body = await parse(response, registerResponseSchema);
      expect(body.data).toMatchObject({ email: user.email, role: 'customer', isActive: true });
    },
  );

  test(
    'rejects a second registration with the same email',
    { annotation: covers('AUTH-04') },
    async ({ usersApi }) => {
      const user = buildUser();
      await usersApi.register(user);

      const duplicate = await usersApi.register({ ...user, password: 'Another1!pass' });

      expect(duplicate.status()).toBe(400);
      expect(await duplicate.json()).toMatchObject({
        errors: [expect.objectContaining({ field: 'email', message: 'email must be unique' })],
      });
    },
  );

  test(
    'signs in with valid credentials and returns a session token',
    { tag: ['@smoke'], annotation: covers('AUTH-02') },
    async ({ usersApi }) => {
      const user = buildUser();
      await usersApi.register(user);

      const response = await usersApi.login(user.email, user.password);

      expect(response.status()).toBe(200);
      const { authentication } = await parse(response, loginResponseSchema);
      expect(authentication.umail).toBe(user.email);
    },
  );

  for (const scenario of [
    { name: 'wrong password', credentials: (email: string) => ({ email, password: 'wrong-pass' }) },
    {
      name: 'unknown email',
      credentials: () => ({ email: 'nobody@example.test', password: 'whatever1!' }),
    },
  ]) {
    test(
      `rejects sign in with ${scenario.name}`,
      { annotation: covers('AUTH-03') },
      async ({ usersApi }) => {
        const user = buildUser();
        await usersApi.register(user);
        const { email, password } = scenario.credentials(user.email);

        const response = await usersApi.login(email, password);

        expect(response.status()).toBe(401);
        expect(await response.text()).toBe('Invalid email or password.');
      },
    );
  }

  test('lists security questions for account recovery', async ({ usersApi }) => {
    const response = await usersApi.securityQuestions();

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0]).toEqual(
      expect.objectContaining({ id: expect.any(Number), question: expect.any(String) }),
    );
  });
});
