import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type CardProps = ComponentPropsWithoutRef<"article"> & {
  variant?: "plain" | "bordered" | "surface";
};

const variants = {
  plain: "",
  bordered: "border hairline",
  surface: "bg-white border hairline shadow-[0_1px_2px_rgba(28,26,26,0.04)]",
};

/** Base card: consistent structure, border and hover behaviour for work & insight cards. */
export function Card({ variant = "surface", className, ...props }: CardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-card transition-[border-color,box-shadow,transform] duration-300 ease-editorial hover:shadow-[0_14px_36px_rgba(28,26,26,0.08)] motion-safe:hover:-translate-y-0.5",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

/** Card content area; the last child (usually the CTA) is pushed to the bottom. */
export function CardBody({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn("flex flex-1 flex-col gap-2.5 p-card-pad [&>*:last-child]:mt-auto", className)}
      {...props}
    />
  );
}
