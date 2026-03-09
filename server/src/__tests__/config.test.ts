import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getConfig } from '../config.js';

const originalCwd = process.cwd();

afterEach(() => {
  process.chdir(originalCwd);
});

describe('getConfig', () => {
  it('loads values from a local .env file', () => {
    const tempDir = path.join(os.tmpdir(), `gold-config-${Date.now()}`);
    mkdirSync(tempDir, { recursive: true });
    writeFileSync(
      path.join(tempDir, '.env'),
      ['GOLD_API_KEY=test-key', 'GOLD_API_BASE_URL=https://example.com/v1', 'PORT=4010', 'USE_MOCK_DATA=true'].join('\n')
    );

    process.chdir(tempDir);

    const config = getConfig(process.env);

    expect(config.GOLD_API_KEY).toBe('test-key');
    expect(config.GOLD_API_BASE_URL).toBe('https://example.com/v1');
    expect(config.PORT).toBe(4010);
    expect(config.USE_MOCK_DATA).toBe(true);
  });

  it('allows startup without GOLD_API_KEY', () => {
    const config = getConfig({
      PORT: '3001'
    } as NodeJS.ProcessEnv);

    expect(config.GOLD_API_KEY).toBeUndefined();
    expect(config.USE_MOCK_DATA).toBe(false);
  });
});
