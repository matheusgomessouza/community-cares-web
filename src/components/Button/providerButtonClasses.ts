import { buttonClasses } from "@/components/Site/buttonClasses";

// A provider button is disabled in 2 cases. During the sign-in, it keeps its
// look and shows the wait cursor. Before the 18+ confirmation, it looks
// disabled, so the person sees that the checkbox comes first.
export function providerButtonClasses(isAuthenticating: boolean) {
  const state = isAuthenticating
    ? "cursor-wait"
    : "disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-sunken disabled:text-fg-disabled";
  return buttonClasses("secondary", "md", `w-full text-[15px] ${state}`);
}
