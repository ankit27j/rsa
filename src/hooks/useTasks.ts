import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { Task, TaskCreateInput, TaskUpdateInput } from "../types/task";
import * as taskApi from "../api/taskApi";
import { queryKeys } from "./queryKeys";

export function useTasks(options?: Partial<UseQueryOptions<Task[], Error>>)
  : ReturnType<typeof useQuery<Task[], Error>> {
  return useQuery<Task[], Error>({
    queryKey: queryKeys.tasks,
    queryFn: taskApi.getTasks,
    ...options,
  });
}

export function useTask(id: string, options?: Partial<UseQueryOptions<Task, Error>>) {
  return useQuery<Task, Error>({
    queryKey: queryKeys.task(id),
    queryFn: () => taskApi.getTaskById(id),
    enabled: Boolean(id),
    ...options,
  });
}

export function useCreateTask(options?: UseMutationOptions<Task, Error, TaskCreateInput>) {
  const qc = useQueryClient();

  return useMutation<Task, Error, TaskCreateInput>({
    mutationFn: taskApi.createTask,
    onSuccess(created) {
      qc.setQueryData<Task[]>(queryKeys.tasks, (prev) => {
        if (!prev) return [created];
        return [created, ...prev];
      });
    },
    ...options,
  });
}

type UpdateContext = { previousTasks?: Task[]; previousTask?: Task };

export function useUpdateTask(options?: UseMutationOptions<Task, Error, TaskUpdateInput, UpdateContext>) {
  const qc = useQueryClient();
  return useMutation<Task, Error, TaskUpdateInput, UpdateContext>({
    mutationFn: taskApi.updateTask,
    async onMutate(variables) {
      await qc.cancelQueries({ queryKey: queryKeys.tasks });
      await qc.cancelQueries({ queryKey: queryKeys.task(variables.id) });

      const previousTasks = qc.getQueryData<Task[]>(queryKeys.tasks);
      const previousTask = qc.getQueryData<Task>(queryKeys.task(variables.id));

      if (previousTasks) {
        qc.setQueryData<Task[]>(queryKeys.tasks, (prev) => {
          if (!prev) return prev;
          return prev.map((t) => (t.id === variables.id ? { ...t, ...variables } : t));
        });
      }
      if (previousTask) {
        qc.setQueryData<Task>(queryKeys.task(variables.id), (prev) => {
          if (!prev) return prev;
          return { ...prev, ...variables };
        });
      }

      return { previousTasks, previousTask };
    },
    onError(_err, variables, ctx) {
      if (ctx?.previousTasks) qc.setQueryData(queryKeys.tasks, ctx.previousTasks);
      if (ctx?.previousTask) qc.setQueryData(queryKeys.task(variables.id), ctx.previousTask);
    },
    onSuccess(updated) {
      qc.setQueryData<Task>(queryKeys.task(updated.id), updated);
      qc.setQueryData<Task[]>(queryKeys.tasks, (prev) => {
        if (!prev) return prev;
        return prev.map((t) => (t.id === updated.id ? updated : t));
      });
    },
    ...options,
  });
}

type DeleteContext = { previousTasks?: Task[]; previousTask?: Task };

export function useDeleteTask(options?: UseMutationOptions<void, Error, string, DeleteContext>) {
  const qc = useQueryClient();
  return useMutation<void, Error, string, DeleteContext>({
    mutationFn: taskApi.deleteTask,
    async onMutate(id) {
      await qc.cancelQueries({ queryKey: queryKeys.tasks });
      await qc.cancelQueries({ queryKey: queryKeys.task(id) });
      const previousTasks = qc.getQueryData<Task[]>(queryKeys.tasks);
      const previousTask = qc.getQueryData<Task>(queryKeys.task(id));

      qc.setQueryData<Task[]>(queryKeys.tasks, (prev) => prev?.filter((t) => t.id !== id));
      qc.removeQueries({ queryKey: queryKeys.task(id) });

      return { previousTasks, previousTask };
    },
    onError(_err, id, ctx) {
      if (ctx?.previousTasks) qc.setQueryData(queryKeys.tasks, ctx.previousTasks);
      if (ctx?.previousTask) qc.setQueryData(queryKeys.task(id), ctx.previousTask);
    },
    onSettled(_data, _err, id) {
      void qc.invalidateQueries({ queryKey: queryKeys.tasks });
      void qc.invalidateQueries({ queryKey: queryKeys.task(id) });
    },
    ...options,
  });
}
