const taskRepository = require('../models/taskRepository');
const { TaskSorter, createSortStrategy, listSortOptions } = require('../patterns/strategy');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['To Do', 'In Progress', 'Done'];

function buildStats(tasks) {
  const stats = { total: tasks.length, 'To Do': 0, 'In Progress': 0, Done: 0 };
  for (const task of tasks) {
    if (stats[task.status] !== undefined) {
      stats[task.status] += 1;
    }
  }
  return stats;
}

async function index(req, res, next) {
  try {
    const status = req.query.status || 'All';
    const sortKey = req.query.sort || 'dueDate';

    const [filteredTasks, allTasks] = await Promise.all([
      taskRepository.findAll(status),
      taskRepository.findAll(),
    ]);

    const sorter = new TaskSorter(createSortStrategy(sortKey));
    const tasks = sorter.sort(filteredTasks);

    res.render('index', {
      tasks,
      stats: buildStats(allTasks),
      sortOptions: listSortOptions(),
      currentSort: sortKey,
      currentStatus: status,
      statuses: ['All', ...STATUSES],
    });
  } catch (error) {
    next(error);
  }
}

function newForm(req, res) {
  res.render('new', { priorities: PRIORITIES, statuses: STATUSES, form: {} , error: null });
}

async function create(req, res, next) {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).render('new', {
        priorities: PRIORITIES,
        statuses: STATUSES,
        form: req.body,
        error: 'Title is required.',
      });
    }

    await taskRepository.create({
      title: title.trim(),
      description: req.body.description,
      assignee: req.body.assignee,
      priority: req.body.priority,
      status: req.body.status,
      dueDate: req.body.dueDate || null,
    });
    res.redirect('/tasks');
  } catch (error) {
    next(error);
  }
}

async function editForm(req, res, next) {
  try {
    const task = await taskRepository.findById(req.params.id);
    if (!task) {
      return res.status(404).render('404', { message: 'Task not found.' });
    }
    res.render('edit', {
      task,
      priorities: PRIORITIES,
      statuses: STATUSES,
      error: null,
    });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      const task = { ...req.body, id: req.params.id };
      return res.status(400).render('edit', {
        task,
        priorities: PRIORITIES,
        statuses: STATUSES,
        error: 'Title is required.',
      });
    }

    const updated = await taskRepository.update(req.params.id, {
      title: title.trim(),
      description: req.body.description,
      assignee: req.body.assignee,
      priority: req.body.priority,
      status: req.body.status,
      dueDate: req.body.dueDate || null,
    });

    if (!updated) {
      return res.status(404).render('404', { message: 'Task not found.' });
    }
    res.redirect('/tasks');
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).send('Invalid status.');
    }
    await taskRepository.updateStatus(req.params.id, status);
    res.redirect(req.get('Referer') || '/tasks');
  } catch (error) {
    next(error);
  }
}

async function destroy(req, res, next) {
  try {
    await taskRepository.remove(req.params.id);
    res.redirect('/tasks');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  index,
  newForm,
  create,
  editForm,
  update,
  updateStatus,
  destroy,
};
