import { getConfig } from './config.js';
import { createApp } from './app.js';
import { GoldService } from './services/goldService.js';
import { MetalPriceApiClient } from './services/metalPriceApi.js';

const config = getConfig();
const provider = new MetalPriceApiClient(config.GOLD_API_KEY, config.GOLD_API_BASE_URL);
const goldService = new GoldService(provider);
const app = createApp(goldService);

app.listen(config.PORT, () => {
  console.log(`Gold price API listening on http://localhost:${config.PORT}`);
});

