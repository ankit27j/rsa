import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";

import type { TaskCreateInput } from "../../types/task";

type Props = {
  open: boolean;
  title?: string;
  initial?: TaskCreateInput;
  confirmText?: string;
  isSubmitting?: boolean;
  onClose(): void;
  onSubmit(values: TaskCreateInput): void;
};

export function TaskFormDialog({
  open,
  title = "New Task",
  initial,
  confirmText = "Create",
  isSubmitting,
  onClose,
  onSubmit,
}: Props) {
  const initialState = useMemo(
    () => ({ title: initial?.title ?? "", description: initial?.description ?? "" }),
    [initial],
  );
  const [values, setValues] = useState(initialState);
  const [touched, setTouched] = useState({ title: false });

  useEffect(() => {
    if (open) {
      setValues(initialState);
      setTouched({ title: false });
    }
  }, [open, initialState]);

  const titleError = touched.title && values.title.trim().length === 0 ? "Title is required" : undefined;

  const handleSubmit = () => {
    setTouched({ title: true });
    if (values.title.trim().length === 0) return;
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim() ? values.description.trim() : undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            label="Title"
            value={values.title}
            required
            onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            onBlur={() => setTouched((t) => ({ ...t, title: true }))}
            error={Boolean(titleError)}
            helperText={titleError}
            inputProps={{ "aria-label": "Title" }}
          />
          <TextField
            label="Description"
            value={values.description}
            multiline
            minRows={3}
            onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
            inputProps={{ "aria-label": "Description" }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={isSubmitting}>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
