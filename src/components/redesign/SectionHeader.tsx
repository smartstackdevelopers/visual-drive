interface SectionHeaderProps {
  label: string;
  title: string;
  titleAccent?: string;
  description?: string;
  align?: "center" | "left";
  index?: string;
  className?: string;
}

const SectionHeader = ({
  label,
  title,
  titleAccent,
  description,
  align = "center",
  index,
  className = "",
}: SectionHeaderProps) => {
  const isCenter = align === "center";
  return (
    <div className={`${isCenter ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} mb-12 sm:mb-14 ${className}`}>
      <div className={`mb-4 flex items-center gap-2.5 ${isCenter ? "justify-center" : "justify-start"}`}>
        <span className="h-0.5 w-6 rounded-full bg-primary" />
        <span className="text-xs font-bold uppercase tracking-wider text-primary">{label}</span>
        {index && (
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">— {index}</span>
        )}
      </div>
      <h2 className="text-balance font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight tracking-tight text-foreground">
        {title}
        {titleAccent && (
          <>
            {" "}
            <span className="text-primary font-bold underline decoration-accent/40 underline-offset-4">{titleAccent}</span>
          </>
        )}
      </h2>
      {description && (
        <p className={`mt-3.5 text-base sm:text-lg leading-relaxed text-foreground/80 ${isCenter ? "mx-auto max-w-2xl" : "max-w-2xl"}`}>
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;