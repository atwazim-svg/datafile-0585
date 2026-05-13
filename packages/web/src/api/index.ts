import { Hono } from 'hono';
import { cors } from "hono/cors";
import { customers } from './routes/customers';
import { upload } from './routes/upload';

const app = new Hono()
  .basePath('api')
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true }))
  .get('/health', (c) => c.json({ status: 'ok' }, 200))
  .route('/customers', customers)
  .route('/upload', upload);

export type AppType = typeof app;
export default app;
