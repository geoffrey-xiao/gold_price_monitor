import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envSchema = z.object({
  GOLD_API_KEY: z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value;
    }

    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }, z.string().min(1).optional()),
  GOLD_API_BASE_URL: z.string().url().default('https://api.metalpriceapi.com/v1'),
  PORT: z.coerce.number().int().positive().default(3001),
  USE_MOCK_DATA: z.preprocess(
    (value) => (typeof value === 'boolean' ? String(value) : value),
    z.enum(['true', 'false']).optional()
  ).transform((value) => value === 'true')
});

export type AppConfig = z.infer<typeof envSchema>;

let cachedConfig: AppConfig | null = null;

export function getConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (cachedConfig && env === process.env) {
    return cachedConfig;
  }

  const mergedEnv = env === process.env ? { ...loadDotEnv(), ...env } : env;
  const parsed = envSchema.safeParse(mergedEnv);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message ?? 'Invalid environment configuration');
  }

  if (env === process.env) {
    cachedConfig = parsed.data;
  }

  return parsed.data;
}

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    return {};
  }

  const parsed: Record<string, string> = {};
  const content = readFileSync(envPath, 'utf8');

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, '');

    if (key) {
      parsed[key] = value;
    }
  }

  return parsed;
}
