import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";

import { TestimonialsPage } from "./TestimonialsPage";
import { renderWithIntl } from "@/test/intl";

function cards() {
  return within(screen.getByRole("region", { name: "Depoimentos recentes" })).getAllByRole("article");
}

describe("TestimonialsPage", () => {
  it("shows the page title in one heading and the 4 sample testimonials", () => {
    renderWithIntl(<TestimonialsPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Depoimentos" })).toBeInTheDocument();
    expect(cards()).toHaveLength(4);
  });

  it("shows initials, role and a date in the locale format", () => {
    renderWithIntl(<TestimonialsPage />);
    const first = cards()[0]!;
    expect(within(first).getByText("LI")).toBeInTheDocument();
    expect(within(first).getByText("Community Organizer")).toBeInTheDocument();
    expect(within(first).getByText("15/10/2023")).toHaveAttribute("dateTime", "2023-10-15");
  });

  it("formats the date for English", () => {
    renderWithIntl(<TestimonialsPage />, { locale: "en" });
    expect(screen.getByText("10/15/2023")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Share your experience" })).toBeInTheDocument();
  });

  it("adds a new testimonial to the top of the list and clears the form", async () => {
    const user = userEvent.setup();
    renderWithIntl(<TestimonialsPage />);

    await user.type(screen.getByLabelText("Seu nome"), "Ana Teresa");
    await user.type(screen.getByLabelText("Como você participa"), "Voluntária");
    await user.type(screen.getByLabelText("Depoimento"), "A cozinha virou ponto de encontro.");
    await user.click(screen.getByRole("button", { name: "Enviar depoimento" }));

    expect(cards()).toHaveLength(5);
    expect(within(cards()[0]!).getByText("A cozinha virou ponto de encontro.")).toBeInTheDocument();
    expect(within(cards()[0]!).getByText("AT")).toBeInTheDocument();
    expect(screen.getByLabelText("Seu nome")).toHaveValue("");
  });

  it("does not add a testimonial with only spaces", async () => {
    const user = userEvent.setup();
    renderWithIntl(<TestimonialsPage />);

    await user.type(screen.getByLabelText("Seu nome"), "   ");
    await user.type(screen.getByLabelText("Como você participa"), "   ");
    await user.type(screen.getByLabelText("Depoimento"), "   ");
    await user.click(screen.getByRole("button", { name: "Enviar depoimento" }));

    expect(cards()).toHaveLength(4);
  });

  it("limits the testimonial to 280 characters and describes the limit", () => {
    renderWithIntl(<TestimonialsPage />);
    const message = screen.getByLabelText("Depoimento");
    expect(message).toHaveAttribute("maxLength", "280");
    expect(message).toHaveAccessibleDescription("Até 280 caracteres.");
  });

  it("leaves out the promises that the code does not keep", () => {
    renderWithIntl(<TestimonialsPage />);
    expect(screen.queryByText(/Revisamos|primeiro nome/i)).not.toBeInTheDocument();
  });

  it("names the city in the lead", () => {
    renderWithIntl(<TestimonialsPage />);
    expect(screen.getByText(/funciona em Blumenau\./)).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderWithIntl(<TestimonialsPage />);
    expect((await axe(container)).violations).toEqual([]);
  });
});
