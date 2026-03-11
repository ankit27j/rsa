import type { ReactNode } from "react";
import { Component } from "react";
import { Alert, AlertTitle, Button, Stack } from "@mui/material";

type Props = {
  children: ReactNode;
};

type State = {
  error?: Error;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = {};

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  handleReset = () => {
    this.setState({ error: undefined });
  };

  render() {
    if (this.state.error) {
      return (
        <Stack sx={{ p: 3 }} spacing={2}>
          <Alert severity="error">
            <AlertTitle>Something went wrong</AlertTitle>
            {this.state.error.message}
          </Alert>
          <Button variant="contained" onClick={this.handleReset}>
            Try again
          </Button>
        </Stack>
      );
    }
    return this.props.children;
  }
}
