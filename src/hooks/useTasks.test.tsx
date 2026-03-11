import type { PropsWithChildren } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

import { createTestQueryClient } from "../tests/utils/testQueryClient";
import { queryKeys } from "./queryKeys";
import { useCreateTask, useDeleteTask, useUpdateTask } from "./useTasks";
import type { Task } from "../types/task";
import * as taskApi from "../api/taskApi";

jest.mock("../utils/delay", () => ({
  delay: () => Promise.resolve(),
  randomDelay: () => 0,
}));

describe("useTasks hooks", () => {
  const seedTask: Task = {
    id: "t1",
    title: "T",
    description: "D",
    completed: false,
    createdAt: new Date().toISOString(),
  };

  function wrapperFactory(qc: ReturnType<typeof createTestQueryClient>) {
    return function Wrapper({ children }: PropsWithChildren) {
      return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
    };
  }

  function deferred<T = unknown>() {
    let resolve!: (value: T) => void;
    let reject!: (reason?: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("useUpdateTask does optimistic update then rollback on error", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData<Task[]>(queryKeys.tasks, [seedTask]);
    qc.setQueryData<Task>(queryKeys.task(seedTask.id), seedTask);

    const d = deferred<Task>();
    jest.spyOn(taskApi, "updateTask").mockImplementationOnce(() => d.promise);

    const { result } = renderHook(() => useUpdateTask(), { wrapper: wrapperFactory(qc) });

    let p: Promise<unknown>;
    act(() => {
      p = result.current.mutateAsync({ id: seedTask.id, completed: true });
    });

    // Optimistic update applied after onMutate resolves.
    await waitFor(() => {
      const optimistic = qc.getQueryData<Task[]>(queryKeys.tasks)![0];
      expect(optimistic.completed).toBe(true);
    });

    d.reject(new Error("fail"));
    await expect(p!).rejects.toThrow("fail");

    // Rolled back
    const rolledBack = qc.getQueryData<Task[]>(queryKeys.tasks)![0];
    expect(rolledBack.completed).toBe(false);
  });

  it("useDeleteTask does optimistic removal then rollback on error", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData<Task[]>(queryKeys.tasks, [seedTask]);
    qc.setQueryData<Task>(queryKeys.task(seedTask.id), seedTask);

    const d = deferred<void>();
    jest.spyOn(taskApi, "deleteTask").mockImplementationOnce(() => d.promise);

    const { result } = renderHook(() => useDeleteTask(), { wrapper: wrapperFactory(qc) });

    let p: Promise<unknown>;
    act(() => {
      p = result.current.mutateAsync(seedTask.id);
    });

    await waitFor(() => {
      expect(qc.getQueryData<Task[]>(queryKeys.tasks)).toEqual([]);
    });

    d.reject(new Error("fail"));
    await expect(p!).rejects.toThrow("fail");

    expect(qc.getQueryData<Task[]>(queryKeys.tasks)).toEqual([seedTask]);
  });

  it("useCreateTask adds created task to tasks list", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData<Task[]>(queryKeys.tasks, []);
    jest
      .spyOn(taskApi, "createTask")
      .mockResolvedValueOnce({ ...seedTask, id: "created", title: "Created" });

    const { result } = renderHook(() => useCreateTask(), { wrapper: wrapperFactory(qc) });

    let createdId: string | undefined;
    await act(async () => {
      const created = await result.current.mutateAsync({ title: "Created" });
      createdId = created.id;
    });

    expect(createdId).toBe("created");

    expect(qc.getQueryData<Task[]>(queryKeys.tasks)?.[0].title).toBe("Created");
  });
});
