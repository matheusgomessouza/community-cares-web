import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { InputTelephoneIntlComponent } from "./InputTelephoneIntlComponent";

describe("InputTelephoneIntlComponent with the real phone input", () => {
  it("reads a number without a country code as a Brazilian number", () => {
    const onChange = vi.fn();
    render(<InputTelephoneIntlComponent onChange={onChange} placeholder="Telefone" />);

    fireEvent.change(screen.getByPlaceholderText("Telefone"), {
      target: { value: "(47) 99999-8888" },
    });

    expect(onChange).toHaveBeenLastCalledWith("+5547999998888");
  });
});
