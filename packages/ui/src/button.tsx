import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "quiet";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap select-none transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-body-xs",
  lg: "h-12 px-6 text-body-s",
};

const variants: Record<Variant, string> = {
  primary: "bg-ink text-on-ink hover:bg-ink-soft",
  secondary: "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--color-line-strong)] hover:bg-sunken",
  quiet: "text-ink-2 hover:text-ink hover:bg-ink/5",
};

type Common = { variant?: Variant; size?: Size };

export function Button({
  variant = "primary",
  size = "lg",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & Common) {
  return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "lg",
  className = "",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & Common) {
  return <a className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}
