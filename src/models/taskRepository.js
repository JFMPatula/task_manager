const { query } = require('../config/db');

const COLUMNS = `
  id,
  title,
  description,
  assignee,
  priority,
  status,
  to_char(due_date, 'YYYY-MM-DD') AS due_date,
  created_at
`;

async function findAll(status) {
  if (status && status !== 'All') {
    const { rows } = await query(
      `SELECT ${COLUMNS} FROM tasks WHERE status = $1 ORDER BY created_at DESC`,
      [status]
    );
    return rows;
  }
  const { rows } = await query(`SELECT ${COLUMNS} FROM tasks ORDER BY created_at DESC`);
  return rows;
}

async function findById(id) {
  const { rows } = await query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1`, [id]);
  return rows[0] || null;
}

async function create(task) {
  const { rows } = await query(
    `INSERT INTO tasks (title, description, assignee, priority, status, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${COLUMNS}`,
    [
      task.title,
      task.description || null,
      task.assignee || null,
      task.priority || 'Medium',
      task.status || 'To Do',
      task.dueDate || null,
    ]
  );
  return rows[0];
}

async function update(id, task) {
  const { rows } = await query(
    `UPDATE tasks
        SET title = $1,
            description = $2,
            assignee = $3,
            priority = $4,
            status = $5,
            due_date = $6
      WHERE id = $7
      RETURNING ${COLUMNS}`,
    [
      task.title,
      task.description || null,
      task.assignee || null,
      task.priority || 'Medium',
      task.status || 'To Do',
      task.dueDate || null,
      id,
    ]
  );
  return rows[0] || null;
}

async function updateStatus(id, status) {
  const { rows } = await query(
    `UPDATE tasks SET status = $1 WHERE id = $2 RETURNING ${COLUMNS}`,
    [status, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rowCount } = await query('DELETE FROM tasks WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  updateStatus,
  remove,
};
