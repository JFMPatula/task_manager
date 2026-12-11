require('dotenv').config();

const app = require('./app');
const { waitForDatabase, ensureSchema } = require('./config/db');

const PORT = Number(process.env.PORT || 3000);

async function start() {
  try {
    await waitForDatabase();
    await ensureSchema();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Task Manager running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start application:', error);
    process.exit(1);
  }
}

start();
