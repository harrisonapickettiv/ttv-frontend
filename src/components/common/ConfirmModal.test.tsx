import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmModal } from "./ConfirmModal";
import { suppressConsole } from "@/test/utils";

// Mock Bootstrap Modal to prevent timer issues
const MockModalContext = React.createContext({ onHide: null });

vi.mock("react-bootstrap", async () => {
  const actual = await vi.importActual("react-bootstrap");

  const MockModal = ({ children, show, centered, onHide, ...props }: any) => {
    if (!show) return null;
    const dialogClassName = centered ? "modal-dialog modal-dialog-centered" : "modal-dialog";
    return (
      <div data-testid="mock-modal" {...props}>
        <div className={dialogClassName}>
          <MockModalContext.Provider value={{ onHide }}>
            {children}
          </MockModalContext.Provider>
        </div>
      </div>
    );
  };

  MockModal.Header = ({ children, closeButton, ...props }: any) => {
    const { onHide } = React.useContext(MockModalContext);
    return (
      <div className="modal-header" {...props}>
        {children}
        {closeButton && (
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onHide}
          />
        )}
      </div>
    );
  };

  const MockModalContext = React.createContext({ onHide: null });

  MockModal.Header = ({ children, closeButton, ...props }: any) => {
    const { onHide } = React.useContext(MockModalContext);
    return (
      <div className="modal-header" {...props}>
        {children}
        {closeButton && (
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onHide}
          />
        )}
      </div>
    );
  };

  MockModal.Body = ({ children, ...props }: any) => (
    <div className="modal-body" {...props}>
      {children}
    </div>
  );

  MockModal.Footer = ({ children, ...props }: any) => (
    <div className="modal-footer" {...props}>
      {children}
    </div>
  );

  MockModal.Title = ({ children, ...props }: any) => (
    <div className="modal-title" {...props}>
      {children}
    </div>
  );

  return {
    ...actual,
    Modal: MockModal,
  };
});

describe("ConfirmModal", () => {
  const defaultProps = {
    show: true,
    title: "Confirm Action",
    message: "Are you sure you want to proceed?",
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe("Visibility", () => {
    it("renders when show is true", () => {
      const restoreConsole = suppressConsole('error');
      render(<ConfirmModal {...defaultProps} />);
      restoreConsole();

      expect(screen.getByText("Confirm Action")).toBeInTheDocument();
      expect(
        screen.getByText("Are you sure you want to proceed?")
      ).toBeInTheDocument();
    });

    it("does not render when show is false", () => {
      const restoreConsole = suppressConsole('error');
      render(<ConfirmModal {...defaultProps} show={false} />);
      restoreConsole();

      expect(screen.queryByText("Confirm Action")).not.toBeInTheDocument();
    });
  });

  describe("Content", () => {
    it("displays the title", () => {
      render(<ConfirmModal {...defaultProps} title="Delete Item" />);

      expect(screen.getByText("Delete Item")).toBeInTheDocument();
    });

    it("displays the message", () => {
      render(
        <ConfirmModal
          {...defaultProps}
          message="This action cannot be undone."
        />
      );

      expect(
        screen.getByText("This action cannot be undone.")
      ).toBeInTheDocument();
    });
  });

  describe("Buttons", () => {
    it("renders confirm button with default text", () => {
      render(<ConfirmModal {...defaultProps} />);

      expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
    });

    it("renders cancel button with default text", () => {
      render(<ConfirmModal {...defaultProps} />);

      expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    });

    it("renders custom confirm text", () => {
      render(<ConfirmModal {...defaultProps} confirmText="Yes, Delete" />);

      expect(
        screen.getByRole("button", { name: "Yes, Delete" })
      ).toBeInTheDocument();
    });

    it("renders custom cancel text", () => {
      render(<ConfirmModal {...defaultProps} cancelText="No, Keep It" />);

      expect(
        screen.getByRole("button", { name: "No, Keep It" })
      ).toBeInTheDocument();
    });
  });

  describe("Variants", () => {
    it("applies primary variant by default", () => {
      render(<ConfirmModal {...defaultProps} />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      expect(confirmButton).toHaveClass("btn-primary");
    });

    it("applies danger variant when specified", () => {
      render(<ConfirmModal {...defaultProps} variant="danger" />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      expect(confirmButton).toHaveClass("btn-danger");
    });

    it("applies warning variant when specified", () => {
      render(<ConfirmModal {...defaultProps} variant="warning" />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      expect(confirmButton).toHaveClass("btn-warning");
    });

    it("applies success variant when specified", () => {
      render(<ConfirmModal {...defaultProps} variant="success" />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      expect(confirmButton).toHaveClass("btn-success");
    });

    it("cancel button always has secondary variant", () => {
      render(<ConfirmModal {...defaultProps} variant="danger" />);

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      expect(cancelButton).toHaveClass("btn-secondary");
    });
  });

  describe("Loading State", () => {
    it("confirm button shows loading state", () => {
      render(<ConfirmModal {...defaultProps} loading={true} />);

      const confirmButton = screen.getByRole("button", { name: "Loading..." });
      expect(confirmButton).toBeInTheDocument();
    });

    it("buttons are disabled during loading", () => {
      render(<ConfirmModal {...defaultProps} loading={true} />);

      const confirmButton = screen.getByRole("button", { name: "Loading..." });
      const cancelButton = screen.getByRole("button", { name: "Cancel" });

      expect(confirmButton).toBeDisabled();
      expect(cancelButton).toBeDisabled();
    });

    it("confirm button shows normal text when not loading", () => {
      render(<ConfirmModal {...defaultProps} loading={false} />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      expect(confirmButton).toBeInTheDocument();
      expect(confirmButton).not.toBeDisabled();
    });

    it("buttons are enabled when not loading", () => {
      render(<ConfirmModal {...defaultProps} loading={false} />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      const cancelButton = screen.getByRole("button", { name: "Cancel" });

      expect(confirmButton).not.toBeDisabled();
      expect(cancelButton).not.toBeDisabled();
    });
  });

  describe("Interactions", () => {
    it("calls onConfirm when confirm button is clicked", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();

      render(<ConfirmModal {...defaultProps} onConfirm={onConfirm} />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      await user.click(confirmButton);

      expect(onConfirm).toHaveBeenCalledOnce();
    });

    it("calls onCancel when cancel button is clicked", async () => {
      const user = userEvent.setup();
      const onCancel = vi.fn();

      render(<ConfirmModal {...defaultProps} onCancel={onCancel} />);

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      await user.click(cancelButton);

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("calls onCancel when close button is clicked", async () => {
      const user = userEvent.setup();
      const onCancel = vi.fn();

      render(<ConfirmModal {...defaultProps} onCancel={onCancel} />);

      const closeButton = screen.getByRole("button", { name: "Close" });
      await user.click(closeButton);

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it("does not call onConfirm when cancel is clicked", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();

      render(<ConfirmModal {...defaultProps} onConfirm={onConfirm} />);

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      await user.click(cancelButton);

      expect(onConfirm).not.toHaveBeenCalled();
    });

    it("does not call onCancel when confirm is clicked", async () => {
      const user = userEvent.setup();
      const onCancel = vi.fn();

      render(<ConfirmModal {...defaultProps} onCancel={onCancel} />);

      const confirmButton = screen.getByRole("button", { name: "Confirm" });
      await user.click(confirmButton);

      expect(onCancel).not.toHaveBeenCalled();
    });
  });

  describe("Modal Structure", () => {
    it("renders with centered prop", () => {
      render(<ConfirmModal {...defaultProps} />);

      // Modal is rendered in document.body, not in the container
      const dialog = document.querySelector(".modal-dialog");
      expect(dialog).toHaveClass("modal-dialog-centered");
    });

    it("has close button in header", () => {
      render(<ConfirmModal {...defaultProps} />);

      const closeButton = screen.getByRole("button", { name: "Close" });
      expect(closeButton).toBeInTheDocument();
    });

    it("renders header, body, and footer sections", () => {
      render(<ConfirmModal {...defaultProps} />);

      // Modal is rendered in document.body, not in the container
      expect(document.querySelector(".modal-header")).toBeInTheDocument();
      expect(document.querySelector(".modal-body")).toBeInTheDocument();
      expect(document.querySelector(".modal-footer")).toBeInTheDocument();
    });
  });
});
