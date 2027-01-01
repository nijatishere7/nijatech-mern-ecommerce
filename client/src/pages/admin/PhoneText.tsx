import type { ReactNode } from "react";

type PhoneTextProps = { short: ReactNode; children: ReactNode };

// Shows a shorter text on phones, where the full one would take two lines.
export const PhoneText = ({ short, children }: PhoneTextProps) => (
  <>
    <span className="md:hidden">{short}</span>
    <span className="max-md:hidden">{children}</span>
  </>
);
