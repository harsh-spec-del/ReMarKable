import { app } from './app';
import { env } from './config/env';
import { ensureDefaultDepartments } from './config/bootstrap';

ensureDefaultDepartments().catch((error) => {
  console.error('Failed to ensure default departments:', error);
});

if (!process.env.FUNCTION_TARGET) {
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

export default app;
