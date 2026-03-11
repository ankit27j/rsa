import type { Task } from "../types/task";

export interface TaskStore {
  getAll(): Task[];
  getById(id: string): Task | undefined;
  setAll(tasks: Task[]): void;
  upsert(task: Task): void;
  remove(id: string): void;
  reset(): void;
}

const seedTasks: Task[] = [
  {
    id: "1",
    title: "Write unit tests",
    description: "Add tests for API, hooks, and UI components.",
    completed: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "2",
    title: "Review React Query patterns",
    description: "Ensure optimistic updates and invalidation are correct.",
    completed: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  },
];

let tasks: Task[] = [...seedTasks];

export function createInMemoryTaskStore(): TaskStore {
  return {
    getAll() {
      return [...tasks].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    },
    getById(id) {
      return tasks.find((t) => t.id === id);
    },
    setAll(next) {
      tasks = [...next];
    },
    upsert(task) {
      const idx = tasks.findIndex((t) => t.id === task.id);
      if (idx === -1) tasks = [task, ...tasks];
      else {
        const copy = [...tasks];
        copy[idx] = task;
        tasks = copy;
      }
    },
    remove(id) {
      tasks = tasks.filter((t) => t.id !== id);
    },
    reset() {
      tasks = [...seedTasks];
    },
  };
}

export const taskStore = createInMemoryTaskStore();
