import type { ReactElement } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { createTestQueryClient } from "./testQueryClient";
import { NotificationsProvider } from "../../components/common/Notifications";

export function renderWithProviders(ui: ReactElement, { route = "/" } = {}) {
  const qc = createTestQueryClient();
  const router = createMemoryRouter([{ path: "*", element: ui }], { initialEntries: [route] });

  return {
    qc,
    router,
    ...render(
      <QueryClientProvider client={qc}>
        <NotificationsProvider>
          <RouterProvider router={router} />
        </NotificationsProvider>
      </QueryClientProvider>,
    ),
  };
}
