import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";

import { LoadingState } from "../components/common/LoadingState";
import { ErrorState } from "../components/common/ErrorState";
import { useNotifications } from "../components/common/Notifications";
import { TaskFilter, type TaskFilterValue } from "../components/tasks/TaskFilter";
import { TaskFormDialog } from "../components/tasks/TaskFormDialog";
import { TaskTable } from "../components/tasks/TaskTable";
import { useCreateTask, useDeleteTask, useTasks, useUpdateTask } from "../hooks/useTasks";
import type { Task, TaskCreateInput } from "../types/task";

export function TaskListPage() {
  const navigate = useNavigate();
  const notifications = useNotifications();
  const tasksQuery = useTasks();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filter, setFilter] = useState<TaskFilterValue>("all");
  const [actionError, setActionError] = useState<string | null>(null);

  const tasks = tasksQuery.data ?? [];
  const filtered = useMemo(() => {
    if (filter === "completed") return tasks.filter((t) => t.completed);
    if (filter === "incomplete") return tasks.filter((t) => !t.completed);
    return tasks;
  }, [tasks, filter]);

  const handleCreate = async (input: TaskCreateInput) => {
    setActionError(null);
    try {
      await createMutation.mutateAsync(input);
      setIsCreateOpen(false);
      notifications.success("Task created");
    } catch (e) {
      const msg = (e as Error).message;
      setActionError(msg);
      notifications.error(msg);
    }
  };

  const handleToggle = async (task: Task) => {
    setActionError(null);
    try {
      await updateMutation.mutateAsync({ id: task.id, completed: !task.completed });
      notifications.success(!task.completed ? "Marked as completed" : "Marked as incomplete");
    } catch (e) {
      const msg = (e as Error).message;
      setActionError(msg);
      notifications.error(msg);
    }
  };

  const handleDelete = async (task: Task) => {
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      notifications.success("Task deleted");
    } catch (e) {
      const msg = (e as Error).message;
      setActionError(msg);
      notifications.error(msg);
    }
  };

  return (
    <>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            Tasks
          </Typography>
          <Button variant="contained" onClick={() => setIsCreateOpen(true)}>
            New
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
        <Stack spacing={2}>
          <Box>
            <TaskFilter value={filter} onChange={setFilter} />
          </Box>

          {actionError && <Alert severity="error">{actionError}</Alert>}

          {tasksQuery.isLoading && <LoadingState label="Loading tasks..." />}
          {tasksQuery.isError && <ErrorState message={tasksQuery.error.message} />}

          {tasksQuery.isSuccess && (
            <>
              {filtered.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No tasks.
                </Typography>
              ) : (
                <TaskTable
                  tasks={filtered}
                  onRowClick={(t) => navigate(`/task/${t.id}`)}
                  onToggleComplete={handleToggle}
                  onDelete={handleDelete}
                  isDeletingId={deleteMutation.isPending ? deleteMutation.variables : undefined}
                />
              )}
            </>
          )}
        </Stack>
      </Container>

      <TaskFormDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </>
  );
}
