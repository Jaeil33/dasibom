import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the 다시봄 title", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "다시봄" }),
    ).toBeInTheDocument();
  });
});
