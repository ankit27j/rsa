import userEvent from "@testing-library/user-event";
import { screen, within, waitForElementToBeRemoved } from "@testing-library/react";

import { TaskListPage } from "./TaskListPage";
import { taskStore } from "../api/taskStore";
import { renderWithProviders } from "../tests/utils/renderWithProviders";

jest.mock("../utils/delay", () => ({
  delay: () => Promise.resolve(),
  randomDelay: () => 0,
}));

describe("TaskListPage", () => {
  beforeEach(() => {
    taskStore.reset();
  });

  it("renders tasks and supports create + toggle + delete", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskListPage />);

    expect(await screen.findByText("Write unit tests")).toBeInTheDocument();

    // Create
    await user.click(screen.getByRole("button", { name: "New" }));

    // wait for dialog to appear
    expect(await screen.findByRole("dialog", { name: "New Task" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Title"), "My task");
    await user.click(screen.getByRole("button", { name: "Create" }));

    // Wait for the dialog to close after submit
    await waitForElementToBeRemoved(() => screen.queryByRole("dialog", { name: "New Task" }));

    expect(await screen.findByText("My task")).toBeInTheDocument();
    const cell = await screen.findByText("My task");
    const row = cell.closest("tr");
    expect(row).toBeTruthy();

    // Toggle completion
    const checkbox = within(row!).getByRole("checkbox", { name: /Toggle My task/i });
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(await screen.findByRole("checkbox", { name: /Toggle My task/i })).toBeChecked();

    // Delete with confirmation
    await user.click(screen.getByRole("button", { name: /Delete My task/i }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Write unit tests")).toBeInTheDocument();
    expect(screen.queryByText("My task")).not.toBeInTheDocument();
  });

  it("validates title", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskListPage />);

    await user.click(screen.getByRole("button", { name: "New" }));
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(screen.getByText("Title is required")).toBeInTheDocument();
  });
});
