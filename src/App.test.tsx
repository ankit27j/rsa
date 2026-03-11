import { render, screen } from "@testing-library/react";

import App from "./App";

jest.mock("./utils/delay", () => ({
  delay: () => Promise.resolve(),
  randomDelay: () => 0,
}));

describe("App", () => {
  it("renders task list shell", async () => {
    render(<App />);
    expect(await screen.findByText("Tasks")).toBeInTheDocument();
    // wait for seed task to load (avoid act warnings)
    expect(await screen.findByText("Write unit tests")).toBeInTheDocument();
  });
});
