const {
  DueDateSortStrategy,
  PrioritySortStrategy,
  StatusSortStrategy,
  TitleSortStrategy,
} = require('./sortStrategies');
const TaskSorter = require('./TaskSorter');

const STRATEGIES = [
  new DueDateSortStrategy(),
  new PrioritySortStrategy(),
  new StatusSortStrategy(),
  new TitleSortStrategy(),
];

const STRATEGY_MAP = STRATEGIES.reduce((map, strategy) => {
  map[strategy.key] = strategy;
  return map;
}, {});

function createSortStrategy(key) {
  return STRATEGY_MAP[key] || STRATEGY_MAP.dueDate;
}

function listSortOptions() {
  return STRATEGIES.map((strategy) => ({ key: strategy.key, label: strategy.label }));
}

module.exports = {
  TaskSorter,
  createSortStrategy,
  listSortOptions,
  STRATEGIES,
};
