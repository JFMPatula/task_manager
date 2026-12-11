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

INSERT INTO tasks (title, description, assignee, priority, status, due_date)
SELECT * FROM (VALUES
  ('Prepare Dockerfile',        'Create a Dockerfile for the Node.js application.',        'Francine',   'High',   'In Progress', CURRENT_DATE + 2),
  ('Configure Docker Compose',  'Define the web service and the PostgreSQL service.',        'Stanley',   'High',   'To Do',       CURRENT_DATE + 3),
  ('Design Strategy diagram',   'Illustrate the Strategy pattern components and relations.', 'Jean',  'Medium', 'To Do',       CURRENT_DATE + 5),
  ('Write project documentation','Complete the documentation and design pattern section.',   'Francine',   'Medium', 'To Do',       CURRENT_DATE + 7),
  ('Test data persistence',     'Verify the database volume keeps data after restart.',      'Jean',   'Low',    'Done',        CURRENT_DATE - 1)
) AS seed(title, description, assignee, priority, status, due_date)
WHERE NOT EXISTS (SELECT 1 FROM tasks);
