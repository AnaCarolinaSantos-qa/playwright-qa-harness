import type { APIResponse } from '@playwright/test';
import { BaseClient, parse } from './base-client';
import { loginResponseSchema, registerResponseSchema } from '../schemas/user.schema';
import type { NewUser } from '../../data/user-factory';

export class UsersClient extends BaseClient {
  register(user: NewUser): Promise<APIResponse> {
    return this.send('POST', 'POST /api/Users', '/api/Users', {
      data: {
        email: user.email,
        password: user.password,
        passwordRepeat: user.password,
        securityQuestion: { id: user.securityQuestionId },
        securityAnswer: user.securityAnswer,
      },
    });
  }

  login(email: string, password: string): Promise<APIResponse> {
    return this.send('POST', 'POST /rest/user/login', '/rest/user/login', {
      data: { email, password },
    });
  }

  securityQuestions(): Promise<APIResponse> {
    return this.send('GET', 'GET /api/SecurityQuestions', '/api/SecurityQuestions');
  }

  /** Registers a user and returns the session (token + basket id). */
  async registerAndLogin(user: NewUser) {
    const registered = await parse(await this.register(user), registerResponseSchema);
    const session = await parse(await this.login(user.email, user.password), loginResponseSchema);
    return { user: registered.data, ...session.authentication };
  }
}
