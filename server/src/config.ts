import { z } from 'zod';

const envSchema = z.object({
  GOLD_API_KEY: z.string().min(1, 'GOLD_API_KEY is required'),
  GOLD_API_BASE_URL: z.string().url().default('https://api.metalpriceapi.com/v1'),
  PORT: z.coerce.number().int().positive().default(3001)
});

export type AppConfig = z.infer<typeof envSchema>;

let cachedConfig: AppConfig | null = null;

export function getConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (cachedConfig && env === process.env) {
    return cachedConfig;
  }

  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message ?? 'Invalid environment configuration');
  }

  if (env === process.env) {
    cachedConfig = parsed.data;
  }

  return parsed.data;
}

