import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WeatherArt } from "./WeatherArt";

describe("WeatherArt", () => {
  it("uses the sun image for clear and cloudy conditions", () => {
    const { rerender } = render(<WeatherArt condition="Clear" />);
    expect(screen.getByRole("img", { name: "Clear" })).toHaveAttribute("src", "/sun.png");

    rerender(<WeatherArt condition="Clouds" />);
    expect(screen.getByRole("img", { name: "Clouds" })).toHaveAttribute("src", "/sun.png");
  });

  it("uses the overcast cloud image for other conditions", () => {
    render(<WeatherArt condition="Rain" />);
    expect(screen.getByRole("img", { name: "Rain" })).toHaveAttribute("src", "/cloud.png");
  });
});
