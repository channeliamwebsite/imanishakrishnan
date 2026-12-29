
/** Page header shared by the gallery pages — the same pattern as /testimonials and /awards. */
export function PageIntro({ label, title, intro }: { label?: string; title: string; intro?: string }) {
  return (
    <div className="animate-rise">
      {label && <p className="type-label text-rose">{label}</p>}
      <h1 className="type-h1 mt-4 max-w-[20ch] text-balance text-foreground">{title}</h1>
      <span aria-hidden className="mt-7 block h-[3px] w-12 rounded-full bg-burgundy" />
      {intro && <p className="type-lead mt-6 max-w-[44rem] text-foreground/75">{intro}</p>}
    </div>
  );
}
