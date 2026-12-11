class TaskSorter {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  sort(tasks) {
    if (!this.strategy) {
      return [...tasks];
    }
    return this.strategy.sort(tasks);
  }
}

module.exports = TaskSorter;
