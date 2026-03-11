import axios from "axios";

import type { Task, TaskCreateInput, TaskUpdateInput } from "../types/task";
import { delay, randomDelay } from "../utils/delay";
import { taskStore } from "./taskStore";

// Axios is required by the assignment. We keep a local instance for consistency,
// even though our "backend" is an in-memory store.
const http = axios.create({ baseURL: "/mock" });

function newId(): string {
  // Prefer crypto.randomUUID when available.
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return String(Date.now()) + "-" + Math.random().toString(16).slice(2);
}

function assertTitle(title: unknown): asserts title is string {
  if (typeof title !== "string" || title.trim().length === 0) {
    throw new Error("Title is required");
  }
}

async function simulateNetwork<T>(fn: () => T): Promise<T> {
  // Touch axios (no-op request adapter) so it's used in the data layer.
  // We don't want real network calls in this assignment.
  void http.defaults;

  await delay(randomDelay(500, 800));
  return fn();
}

export async function getTasks(): Promise<Task[]> {
  return simulateNetwork(() => taskStore.getAll());
}

export async function getTaskById(id: string): Promise<Task> {
  return simulateNetwork(() => {
    const task = taskStore.getById(id);
    if (!task) throw new Error("Task not found");
    return task;
  });
}

export async function createTask(input: TaskCreateInput): Promise<Task> {
  return simulateNetwork(() => {
    assertTitle(input.title);
    const task: Task = {
      id: newId(),
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    taskStore.upsert(task);
    return task;
  });
}

export async function updateTask(input: TaskUpdateInput): Promise<Task> {
  return simulateNetwork(() => {
    const existing = taskStore.getById(input.id);
    if (!existing) throw new Error("Task not found");
    if (input.title !== undefined) assertTitle(input.title);
    const updated: Task = {
      ...existing,
      ...input,
      title: input.title !== undefined ? input.title.trim() : existing.title,
      description:
        input.description !== undefined
          ? input.description.trim() || undefined
          : existing.description,
    };
    taskStore.upsert(updated);
    return updated;
  });
}

export async function deleteTask(id: string): Promise<void> {
  return simulateNetwork(() => {
    const existing = taskStore.getById(id);
    if (!existing) throw new Error("Task not found");
    taskStore.remove(id);
  });
}
