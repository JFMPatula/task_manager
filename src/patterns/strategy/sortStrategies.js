const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };
const STATUS_WEIGHT = { 'To Do': 1, 'In Progress': 2, Done: 3 };

class DueDateSortStrategy {
  get key() {
    return 'dueDate';
  }

  get label() {
    return 'Due date (earliest first)';
  }

  sort(tasks) {
    return [...tasks].sort((a, b) => {
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return a.due_date.localeCompare(b.due_date);
    });
  }
}

class PrioritySortStrategy {
  get key() {
    return 'priority';
  }

  get label() {
    return 'Priority (high to low)';
  }

  sort(tasks) {
    return [...tasks].sort(
      (a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
    );
  }
}

class StatusSortStrategy {
  get key() {
    return 'status';
  }

  get label() {
    return 'Status (workflow order)';
  }

  sort(tasks) {
    return [...tasks].sort(
      (a, b) => (STATUS_WEIGHT[a.status] || 0) - (STATUS_WEIGHT[b.status] || 0)
    );
  }
}

class TitleSortStrategy {
  get key() {
    return 'title';
  }

  get label() {
    return 'Title (A to Z)';
  }

  sort(tasks) {
    return [...tasks].sort((a, b) => a.title.localeCompare(b.title));
  }
}

module.exports = {
  DueDateSortStrategy,
  PrioritySortStrategy,
  StatusSortStrategy,
  TitleSortStrategy,
};
