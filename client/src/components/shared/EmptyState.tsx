import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  text?: string;
  children?: ReactNode;
};

export const EmptyState = ({
  icon,
  title,
  text,
  children,
}: EmptyStateProps) => (
  <div className="py-16 px-6 text-center">
    <div className="mb-4 flex justify-center text-muted/50">{icon}</div>
    <h2 className="text-2xl font-medium tracking-tighter text-ink">{title}</h2>
    {text && <p className="mt-2 text-muted">{text}</p>}
    {children && <div className="mt-6">{children}</div>}
  </div>
);
