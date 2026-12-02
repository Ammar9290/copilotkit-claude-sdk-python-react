"use client";

/**
 * ⚠ SELF-DEFINED — not from the CopilotKit docs.
 *
 * The two A2UI doc pages print their `renderers.tsx` in full, but those
 * renderers import `Card`, `Badge`, `Button`, `Separator` and a `CardShell`
 * from a sibling `_components/` directory that the pages never show. They are
 * ordinary shadcn-style primitives, so they are rebuilt here from their usage
 * — same names, same props, Tailwind only.
 *
 * Both A2UI routes list this file explicitly so nobody mistakes it for
 * documented API. Everything else in the A2UI catalogs is the docs'.
 */

import { useRef, type ReactNode } from "react";

export function Card({
  className = "",
  children,
  ...rest
}: {
  className?: string;
  children?: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = "default",
  className = "",
  children,
  ...rest // CHANGED: spread rest so the doc's `data-testid` reaches the DOM
}: {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "error" | "info";
  className?: string;
  children?: ReactNode;
} & React.HTMLAttributes<HTMLSpanElement>) {
  const variants: Record<string, string> = {
    default: "border-transparent bg-neutral-900 text-white dark:bg-slate-100 dark:text-slate-900",
    secondary: "border-transparent bg-neutral-100 text-neutral-900 dark:bg-slate-800 dark:text-slate-100",
    outline: "border-neutral-300 text-neutral-700 dark:border-slate-600 dark:text-slate-300",
    success: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
    warning: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    error: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200",
    info: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${variants[variant] ?? variants.default} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}

export function Button({
  className = "",
  children,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-slate-100 dark:text-slate-900 ${className}`}
    >
      {children}
    </button>
  );
}

export function Separator({ className = "" }: { className?: string }) {
  return <div className={`h-px shrink-0 bg-neutral-200 dark:bg-slate-700 ${className}`} />;
}

/** A titled card with an optional subtitle — the dynamic catalog's container. */
export function CardShell({
  title,
  subtitle,
  testid,
  cardId,
  children,
}: {
  title?: string;
  subtitle?: string;
  testid?: string;
  cardId?: string;
  children?: ReactNode;
}) {
  return (
    <Card className="w-full p-4" data-testid={testid} data-card-id={cardId}>
      {(title || subtitle) && (
        <header className="mb-3">
          {title && (
            <h3 className="text-sm font-semibold leading-none tracking-tight text-neutral-900 dark:text-slate-100">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </header>
      )}
      {children}
    </Card>
  );
}

/** Palette for the dynamic catalog's charts. */
export const CHART_COLORS = [
  "#4285f4",
  "#34a853",
  "#fbbc04",
  "#ea4335",
  "#a142f4",
  "#00acc1",
];

// ADDED: more self-defined helpers the updated dynamic-schema renderers.tsx
// imports but the page never shows (shadcn Card parts, the donut, the
// animated bar shape, the tooltip style and the "seen bars" hook).

export function CardHeader({ className = "", ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col gap-1 p-4 pb-2 ${className}`} {...rest} />;
}

export function CardTitle({ className = "", ...rest }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`text-sm font-semibold leading-none tracking-tight text-neutral-900 dark:text-slate-100 ${className}`}
      {...rest}
    />
  );
}

export function CardDescription({ className = "", ...rest }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-xs text-neutral-500 dark:text-slate-400 ${className}`} {...rest} />;
}

export function CardContent({ className = "", ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-4 pt-2 ${className}`} {...rest} />;
}

export const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  borderRadius: 8,
  border: "1px solid var(--border)",
  background: "var(--background)",
  color: "var(--foreground)",
  fontSize: 12,
};

/** Plain-SVG donut so the legend below it can stay the doc's own markup. */
export function DonutChart({ data }: { data: { label: string; value: number | string }[] }) {
  const values = data.map((d) => Number(d.value) || 0);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const r = 60;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 160 160" className="mx-auto h-40 w-40">
      {values.map((v, i) => {
        const len = (v / total) * circ;
        const el = (
          <circle
            key={i}
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke={CHART_COLORS[i % CHART_COLORS.length]}
            strokeWidth="24"
            strokeDasharray={`${len} ${circ - len}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 80 80)"
          />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}

/** Tracks which bar indices have been painted, so only new bars animate in. */
export function useSeenIndices() {
  const seen = useRef(new Set<number>());
  const isNew = (index: number) => {
    if (seen.current.has(index)) return false;
    seen.current.add(index);
    return true;
  };
  return { isNew };
}

export function AnimatedBar({
  x,
  y,
  width,
  height,
  fill,
  isNew,
}: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  isNew?: boolean;
}) {
  if (!width || !height || height <= 0) return null;
  const rx = Math.min(6, width / 2);
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      fill={fill}
      style={isNew ? { animation: "barSlideIn 0.5s ease-out" } : undefined}
    />
  );
}
