import { Alert } from "@mui/material";

export function ErrorState({ message }: { message: string }) {
  return (
    <Alert severity="error" role="alert">
      {message}
    </Alert>
  );
}
