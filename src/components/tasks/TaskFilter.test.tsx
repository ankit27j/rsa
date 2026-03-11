import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TaskFilter } from "./TaskFilter";

describe("TaskFilter", () => {
  it("calls onChange when selecting a filter", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<TaskFilter value="all" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith("completed");
  });
});
