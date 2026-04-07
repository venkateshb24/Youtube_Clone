const app = require('./app');
const { connectDatabase } = require('./config/db');
const { env } = require('./config/env');

async function start() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
