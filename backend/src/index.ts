import { app } from './app';
import { env } from './config/env';
import { ensureDefaults } from './config/bootstrap';

ensureDefaults().catch((error) => {
  console.error('Failed to seed defaults:', error);
});

if (!process.env.FUNCTION_TARGET) {
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

export default app;
