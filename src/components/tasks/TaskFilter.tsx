import { ToggleButton, ToggleButtonGroup } from "@mui/material";

export type TaskFilterValue = "all" | "completed" | "incomplete";

export function TaskFilter({
  value,
  onChange,
}: {
  value: TaskFilterValue;
  onChange(next: TaskFilterValue): void;
}) {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={value}
      onChange={(_e, next) => {
        if (next) onChange(next);
      }}
      aria-label="Task filter"
    >
      <ToggleButton value="all">All</ToggleButton>
      <ToggleButton value="completed">Completed</ToggleButton>
      <ToggleButton value="incomplete">Incomplete</ToggleButton>
    </ToggleButtonGroup>
  );
}
