"use client";

import { Link } from "@/i18n/navigation";
import { useAuth } from "./AuthProvider";

// The location form needs a session, so a visitor without one goes to the
// sign-in page first. GitHubButtonComponent and GoogleButtonComponent then
// open the form.
export function SubmitLocationLink({
  className,
  children,
  onClick,
}: {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const { status } = useAuth();
  return (
    <Link
      href={status === "signed-in" ? "/location" : "/sign-in"}
      className={className}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
