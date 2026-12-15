import { z } from 'zod';

/** Juice Shop wraps most REST payloads in `{ status, data }`. */
export const envelope = <T extends z.ZodTypeAny>(data: T) =>
  z.object({
    status: z.literal('success'),
    data,
  });
