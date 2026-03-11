import type { PropsWithChildren } from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Alert, Snackbar } from "@mui/material";

export type NotificationSeverity = "success" | "info" | "warning" | "error";

export type Notification = {
  message: string;
  severity?: NotificationSeverity;
};

type NotificationsContextValue = {
  notify(n: Notification): void;
  success(message: string): void;
  info(message: string): void;
  warning(message: string): void;
  error(message: string): void;
};

const noop = () => undefined;
const defaultCtx: NotificationsContextValue = {
  notify: noop,
  success: noop,
  info: noop,
  warning: noop,
  error: noop,
};

// Provide no-op default so tests/pages can render without explicitly wrapping
// in the provider (UI-only feature; should never crash the app).
const NotificationsContext = createContext<NotificationsContextValue>(defaultCtx);

export function NotificationsProvider({ children }: PropsWithChildren) {
  const [queue, setQueue] = useState<Notification[]>([]);
  const [current, setCurrent] = useState<Notification | null>(null);

  // Mark as used for TS `noUnusedLocals` in strict setups.
  // (Queue is otherwise only read inside effects.)
  void queue;
  const [open, setOpen] = useState(false);

  const processQueue = useCallback(() => {
    setQueue((q) => {
      if (current || q.length === 0) return q;
      const [next, ...rest] = q;
      setCurrent(next);
      setOpen(true);
      return rest;
    });
  }, [current]);

  const enqueue = useCallback(
    (n: Notification) => {
      setQueue((q) => [...q, n]);
      // If nothing is showing, start immediately.
      if (!open && !current) {
        setCurrent(n);
        setOpen(true);
      }
    },
    [current, open],
  );

  const ctx = useMemo<NotificationsContextValue>(
    () => ({
      notify: enqueue,
      success: (message) => enqueue({ message, severity: "success" }),
      info: (message) => enqueue({ message, severity: "info" }),
      warning: (message) => enqueue({ message, severity: "warning" }),
      error: (message) => enqueue({ message, severity: "error" }),
    }),
    [enqueue],
  );

  return (
    <NotificationsContext.Provider value={ctx}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        onClose={() => setOpen(false)}
        TransitionProps={{
          onExited: () => {
            setCurrent(null);
            processQueue();
          },
        }}
      >
        <Alert
          severity={current?.severity ?? "info"}
          variant="filled"
          onClose={() => setOpen(false)}
          sx={{ width: "100%" }}
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
