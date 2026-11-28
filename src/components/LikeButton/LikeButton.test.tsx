import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { expectNoA11yViolations } from "../../test-utils/a11y";
import { LikeButton } from "./LikeButton";

describe("LikeButton", () => {
  it("renders the count", () => {
    render(<LikeButton liked={false} count={5} onToggle={vi.fn()} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("reflects the liked prop via aria-pressed and label", () => {
    render(<LikeButton liked count={5} onToggle={vi.fn()} likeLabel="Like" unlikeLabel="Unlike" />);
    const btn = screen.getByRole("button", { name: "Unlike" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onToggle on click", () => {
    const onToggle = vi.fn();
    render(<LikeButton liked={false} count={5} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("stops the click from bubbling to a parent handler", () => {
    // A clickable card (role="button"/tabIndex/onKeyDown, same pattern real
    // consumers nest this in) is the realistic scenario this guards against —
    // a plain <div onClick> would itself be an a11y violation.
    const onToggle = vi.fn();
    const parentClick = vi.fn();
    render(
      <div
        role="button"
        tabIndex={0}
        onClick={parentClick}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") parentClick(); }}
      >
        <LikeButton liked={false} count={0} onToggle={onToggle} likeLabel="Like" />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(parentClick).not.toHaveBeenCalled();
  });

  it("does not call onToggle when disabled", () => {
    const onToggle = vi.fn();
    render(<LikeButton liked={false} count={0} onToggle={onToggle} disabled />);
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<LikeButton liked count={5} onToggle={vi.fn()} />);
    await expectNoA11yViolations(container);
  });
});
