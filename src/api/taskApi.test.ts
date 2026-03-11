import { createTask, deleteTask, getTaskById, getTasks, updateTask } from "./taskApi";
import { taskStore } from "./taskStore";

jest.mock("../utils/delay", () => ({
  delay: () => Promise.resolve(),
  randomDelay: () => 0,
}));

describe("taskApi", () => {
  beforeEach(() => {
    taskStore.reset();
  });

  it("gets tasks", async () => {
    const tasks = await getTasks();
    expect(tasks.length).toBeGreaterThan(0);
  });

  it("creates, updates and deletes a task", async () => {
    const created = await createTask({ title: "New task", description: "desc" });
    expect(created.id).toBeTruthy();
    expect(created.completed).toBe(false);

    const fetched = await getTaskById(created.id);
    expect(fetched.title).toBe("New task");

    const updated = await updateTask({ id: created.id, completed: true, title: "Updated" });
    expect(updated.completed).toBe(true);
    expect(updated.title).toBe("Updated");

    await deleteTask(created.id);
    await expect(getTaskById(created.id)).rejects.toThrow("Task not found");
  });

  it("validates title", async () => {
    await expect(createTask({ title: "", description: "x" })).rejects.toThrow("Title is required");
  });
});
