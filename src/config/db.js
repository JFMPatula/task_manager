const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || process.env.PGHOST || 'localhost',
  port: Number(process.env.DB_PORT || process.env.PGPORT || 5432),
  user: process.env.DB_USER || process.env.PGUSER || 'taskuser',
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD || 'taskpass',
  database: process.env.DB_NAME || process.env.PGDATABASE || 'taskdb',
});

async function query(text, params) {
  return pool.query(text, params);
}

async function waitForDatabase(attempts = 15, delayMs = 2000) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (error) {
      if (attempt === attempts) {
        throw error;
      }
      console.log(`Database not ready (attempt ${attempt}/${attempts}). Retrying in ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id          SERIAL PRIMARY KEY,
      title       VARCHAR(200) NOT NULL,
      description TEXT,
      assignee    VARCHAR(120),
      priority    VARCHAR(10)  NOT NULL DEFAULT 'Medium',
      status      VARCHAR(20)  NOT NULL DEFAULT 'To Do',
      due_date    DATE,
      created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM tasks');
  if (rows[0].count === 0) {
    await pool.query(
      `INSERT INTO tasks (title, description, assignee, priority, status, due_date) VALUES
        ('Prepare Dockerfile', 'Create a Dockerfile for the Node.js application.', 'Francine', 'High', 'In Progress', CURRENT_DATE + 2),
        ('Configure Docker Compose', 'Define the web service and the PostgreSQL service.', 'Stanley', 'High', 'To Do', CURRENT_DATE + 3),
        ('Design Strategy diagram', 'Illustrate the Strategy pattern components and relations.', 'Jean', 'Medium', 'To Do', CURRENT_DATE + 5),
        ('Write project documentation', 'Complete the documentation and design pattern section.', 'Francine', 'Medium', 'To Do', CURRENT_DATE + 7),
        ('Test data persistence', 'Verify the database volume keeps data after restart.', 'Jean', 'Low', 'Done', CURRENT_DATE - 1);`
    );
  }
}

module.exports = { pool, query, waitForDatabase, ensureSchema };
