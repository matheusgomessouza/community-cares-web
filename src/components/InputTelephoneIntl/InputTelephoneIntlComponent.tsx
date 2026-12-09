import React, { forwardRef } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import * as interfaces from "../../interfaces";

export const InputTelephoneIntlComponent = forwardRef<
  HTMLInputElement,
  interfaces.InputTelephoneIntlProps
>((
  { onChange, onBlur, value, name, disabled, id, describedBy, placeholder = "Enter phone number" },
  ref,
) => {
  return (
    <div className="phone-input-wrapper">
      <PhoneInput
        className="flex h-12 w-full items-center gap-2 rounded-md border border-line-strong bg-surface-raised px-3 font-sans text-body text-fg focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-line-focus"
        id={id}
        // Without a default country, "(47) 99999-8888" reads as +47 (Norway)
        // and the area code is lost. The site serves Brazil.
        defaultCountry="BR"
        aria-describedby={describedBy}
        onChange={onChange}
        onBlur={onBlur}
        value={value}
        name={name}
        disabled={disabled}
        placeholder={placeholder}
      />
      <style jsx>{`
        .phone-input-wrapper :global(.PhoneInputInput) {
          outline: none !important;
          border: none !important;
        }
        .phone-input-wrapper :global(.PhoneInputInput) {
          background: transparent;
        }
      `}</style>
    </div>
  );
});

InputTelephoneIntlComponent.displayName = "InputTelephoneIntlComponent";
