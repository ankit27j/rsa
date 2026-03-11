import { useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";

import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { useNotifications } from "../components/common/Notifications";
import { useDeleteTask, useTask, useUpdateTask } from "../hooks/useTasks";
import type { TaskUpdateInput } from "../types/task";

export function TaskDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const taskQuery = useTask(id);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const task = taskQuery.data;

  const [draft, setDraft] = useState<{ title: string; description: string }>({ title: "", description: "" });
  const [touched, setTouched] = useState({ title: false });
  const [showDelete, setShowDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // When task loads, seed the draft values.
  useMemo(() => {
    if (task) {
      setDraft({ title: task.title, description: task.description ?? "" });
      setTouched({ title: false });
    }
    return null;
  }, [task]);

  const titleError = touched.title && draft.title.trim().length === 0 ? "Title is required" : undefined;
  const isDirty = Boolean(task && (draft.title !== task.title || draft.description !== (task.description ?? "")));

  const handleSave = async () => {
    if (!task) return;
    setTouched({ title: true });
    if (draft.title.trim().length === 0) return;

    setActionError(null);
    const input: TaskUpdateInput = {
      id: task.id,
      title: draft.title.trim(),
      description: draft.description.trim() ? draft.description.trim() : undefined,
    };
    try {
      await updateMutation.mutateAsync(input);
      notifications.success("Task saved");
    } catch (e) {
      const msg = (e as Error).message;
      setActionError(msg);
      notifications.error(msg);
    }
  };

  const handleToggleCompleted = async () => {
    if (!task) return;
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

  const handleDelete = async () => {
    if (!task) return;
    setActionError(null);
    setShowDelete(false);
    try {
      await deleteMutation.mutateAsync(task.id);
      notifications.success("Task deleted");
      navigate("/");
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
          <Button
            component={RouterLink}
            to="/"
            color="inherit"
            aria-label="Back"
          >
            Back
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            color="error"
            onClick={() => setShowDelete(true)}
            disabled={deleteMutation.isPending}
          >
            Delete
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
        {taskQuery.isLoading && <LoadingState label="Loading task..." />}
        {taskQuery.isError && <ErrorState message={taskQuery.error.message} />}

        {taskQuery.isSuccess && task && (
          <Stack spacing={2}>
            {actionError && <Alert severity="error">{actionError}</Alert>}

            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6">Task Details</Typography>
                  <Divider />
                  <TextField
                    label="Title"
                    value={draft.title}
                    required
                    onBlur={() => setTouched({ title: true })}
                    onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                    error={Boolean(titleError)}
                    helperText={titleError}
                    inputProps={{ "aria-label": "Title" }}
                  />
                  <TextField
                    label="Description"
                    value={draft.description}
                    multiline
                    minRows={4}
                    onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                    inputProps={{ "aria-label": "Description" }}
                  />

                  <FormControlLabel
                    control={
                      <Switch
                        checked={task.completed}
                        onChange={handleToggleCompleted}
                        inputProps={{ "aria-label": "Completed" }}
                      />
                    }
                    label={task.completed ? "Completed" : "Incomplete"}
                  />

                  <Typography variant="body2" color="text.secondary">
                    Created: {new Date(task.createdAt).toLocaleString()}
                  </Typography>

                  <Stack direction="row" spacing={2}>
                    <Button variant="contained" onClick={handleSave} disabled={!isDirty || updateMutation.isPending}>
                      Save
                    </Button>
                    <Button component={RouterLink} to="/" color="inherit">
                      Back to list
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        )}
      </Container>

      <ConfirmDialog
        open={showDelete}
        title="Delete this task?"
        description="This action cannot be undone."
        isConfirmLoading={deleteMutation.isPending}
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
