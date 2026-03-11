import { useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import type { Task } from "../../types/task";
import { ConfirmDialog } from "../common/ConfirmDialog";

type Props = {
  tasks: Task[];
  onRowClick(task: Task): void;
  onToggleComplete(task: Task): void;
  onDelete(task: Task): void;
  isDeletingId?: string;
};

export function TaskTable({ tasks, onRowClick, onToggleComplete, onDelete, isDeletingId }: Props) {
  const [confirm, setConfirm] = useState<{ open: boolean; task?: Task }>({ open: false });
  const deleteLabel = useMemo(() => (confirm.task ? `Delete ${confirm.task.title}?` : "Delete task?"), [confirm.task]);

  return (
    <>
      <Table size="small" aria-label="Task table">
        <TableHead>
          <TableRow>
            <TableCell width={56}>Done</TableCell>
            <TableCell>Title</TableCell>
            <TableCell>Created</TableCell>
            <TableCell width={56} align="right">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((task) => (
            <TableRow
              key={task.id}
              hover
              role="row"
              onClick={() => onRowClick(task)}
              sx={{ cursor: "pointer" }}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={task.completed}
                  onChange={() => onToggleComplete(task)}
                  inputProps={{ "aria-label": `Toggle ${task.title}` }}
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2" sx={{ textDecoration: task.completed ? "line-through" : "none" }}>
                  {task.title}
                </Typography>
              </TableCell>
              <TableCell>{new Date(task.createdAt).toLocaleString()}</TableCell>
              <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                <Button
                  color="error"
                  size="small"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => setConfirm({ open: true, task })}
                  disabled={Boolean(isDeletingId)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ConfirmDialog
        open={confirm.open}
        title={deleteLabel}
        description="This action cannot be undone."
        isConfirmLoading={Boolean(confirm.task && isDeletingId === confirm.task.id)}
        onCancel={() => setConfirm({ open: false })}
        onConfirm={() => {
          if (!confirm.task) return;
          // Close immediately after confirming; deletion continues in background.
          setConfirm({ open: false, task: undefined });
          onDelete(confirm.task);
        }}
      />
    </>
  );
}
