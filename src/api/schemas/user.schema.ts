import { z } from 'zod';
import { envelope } from './common';

export const userSchema = z.object({
  id: z.number().int().positive(),
  email: z.email(),
  role: z.enum(['customer', 'deluxe', 'accounting', 'admin']),
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const registerResponseSchema = envelope(userSchema);

export const loginResponseSchema = z.object({
  authentication: z.object({
    token: z.string().regex(/^[\w-]+\.[\w-]+\.[\w-]+$/, 'token must be a JWT'),
    bid: z.number().int().positive(),
    umail: z.email(),
  }),
});

export type User = z.infer<typeof userSchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
