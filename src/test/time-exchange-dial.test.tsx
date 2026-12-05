import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TimeExchangeDial } from "@/components/ichha/TimeExchangeDial";

describe("TimeExchangeDial", () => {
  it("embeds the provided 2D canvas clock", () => {
    render(<TimeExchangeDial />);

    const dial = screen.getByTitle("ICHHA time exchange clock");
    expect(dial).toHaveAttribute("src", "/ichha-dial.html");
  });
});
