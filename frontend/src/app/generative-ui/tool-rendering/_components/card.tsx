// ADDED: minimal shadcn/ui-style Card primitives (the doc imports these but does not publish them).
import React from "react";

type DivProps = React.HTMLAttributes<HTMLDivElement>;
const cx = (...c: (string | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ className, ...props }: DivProps) {
  return (
    <div
      className={cx(
        "rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-sm dark:border-border dark:bg-card dark:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: DivProps) {
  return <div className={cx("flex flex-col space-y-1.5 p-4", className)} {...props} />;
}

export function CardTitle({ className, ...props }: DivProps) {
  return <div className={cx("font-semibold leading-none", className)} {...props} />;
}

export function CardDescription({ className, ...props }: DivProps) {
  return <div className={cx("text-sm text-neutral-500", className)} {...props} />;
}

export function CardContent({ className, ...props }: DivProps) {
  return <div className={cx("p-4 pt-0", className)} {...props} />;
}
