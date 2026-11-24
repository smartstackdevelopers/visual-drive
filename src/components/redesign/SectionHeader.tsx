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
    <div className={`${isCenter ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} mb-14 ${className}`}>
      <div className={`mb-5 flex items-center gap-3 ${isCenter ? "justify-center" : "justify-start"}`}>
        <span className="h-px w-10 bg-primary/70" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.34em] text-primary">{label}</span>
        {index && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.34em] tabular-nums text-foreground/55">— {index}</span>
        )}
      </div>
      <h2 className="text-balance font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.025em] text-foreground sm:text-[34px] lg:text-[44px]">
        {title}
        {titleAccent && (
          <>
            {" "}
            <span className="italic font-medium text-accent">{titleAccent}</span>
          </>
        )}
      </h2>
      {description && (
        <p className={`mt-5 text-[15px] leading-[1.7] text-foreground/75 sm:text-[16px] ${isCenter ? "mx-auto max-w-xl" : "max-w-xl"}`}>
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;