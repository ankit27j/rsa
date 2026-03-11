import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { TaskDetailsPage } from "./TaskDetailsPage";
import { taskStore } from "../api/taskStore";
import { createTestQueryClient } from "../tests/utils/testQueryClient";

jest.mock("../utils/delay", () => ({
  delay: () => Promise.resolve(),
  randomDelay: () => 0,
}));

function renderDetailsRoute(taskId: string) {
  const qc = createTestQueryClient();
  const router = createMemoryRouter(
    [
      { path: "/", element: <div>List</div> },
      { path: "/task/:id", element: <TaskDetailsPage /> },
    ],
    { initialEntries: [`/task/${taskId}`] },
  );

  return {
    qc,
    router,
    ui: (
      <QueryClientProvider client={qc}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    ),
  };
}

describe("TaskDetailsPage", () => {
  beforeEach(() => {
    taskStore.reset();
  });

  it("shows task and supports editing + saving", async () => {
    const user = userEvent.setup();
    const { ui } = renderDetailsRoute("1");
    render(ui);

    expect(await screen.findByText("Task Details")).toBeInTheDocument();
    const title = screen.getByLabelText("Title");
    await user.clear(title);
    await user.type(title, "Updated title");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByDisplayValue("Updated title")).toBeInTheDocument();
  });

  it("deletes and redirects to list", async () => {
    const user = userEvent.setup();
    const { ui } = renderDetailsRoute("1");
    render(ui);

    expect(await screen.findByText("Task Details")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("List")).toBeInTheDocument();
  });
});
