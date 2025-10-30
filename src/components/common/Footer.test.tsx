import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  describe("Branding", () => {
    it("renders the brand name", () => {
      render(<Footer />);

      expect(screen.getByText("Tabletop Vault")).toBeInTheDocument();
    });

    it("renders the tagline", () => {
      render(<Footer />);

      expect(
        screen.getByText("Your premier board game marketplace.")
      ).toBeInTheDocument();
    });
  });

  describe("Copyright", () => {
    it("displays copyright text", () => {
      render(<Footer />);

      expect(
        screen.getByText(/© .* Tabletop Vault\. All rights reserved\./)
      ).toBeInTheDocument();
    });

    it("displays current year in copyright", () => {
      render(<Footer />);

      const currentYear = new Date().getFullYear();
      expect(
        screen.getByText(new RegExp(`© ${currentYear} Tabletop Vault`))
      ).toBeInTheDocument();
    });
  });

  describe("Structure", () => {
    it("renders as a footer element", () => {
      const { container } = render(<Footer />);

      const footer = container.querySelector("footer");
      expect(footer).toBeInTheDocument();
    });

    it("applies correct styling classes", () => {
      const { container } = render(<Footer />);

      const footer = container.querySelector("footer");
      expect(footer).toHaveClass("bg-dark");
      expect(footer).toHaveClass("text-light");
      expect(footer).toHaveClass("mt-5");
      expect(footer).toHaveClass("py-4");
    });

    it("uses Bootstrap grid layout", () => {
      const { container } = render(<Footer />);

      const row = container.querySelector(".row");
      expect(row).toBeInTheDocument();

      const cols = container.querySelectorAll('[class*="col-"]');
      expect(cols.length).toBe(2);
    });

    it("contains a container element", () => {
      const { container } = render(<Footer />);

      const containerDiv = container.querySelector(".container");
      expect(containerDiv).toBeInTheDocument();
    });
  });

  describe("Responsive Layout", () => {
    it("has responsive column classes", () => {
      const { container } = render(<Footer />);

      const leftCol = container.querySelector(".col-md-6");
      expect(leftCol).toBeInTheDocument();
    });

    it("right column has text alignment class", () => {
      const { container } = render(<Footer />);

      const rightCol = container.querySelector(".text-md-end");
      expect(rightCol).toBeInTheDocument();
    });
  });
});
