import { useMemo, type AnchorHTMLAttributes } from "react";

type ObfuscatedEmailProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> & {
  email: string;
  label?: string;
};

/**
 * Renders a usable mailto link without exposing a single contiguous plaintext address
 * in the initial HTML (helps with scraper-style SEO / spam checks).
 */
export function ObfuscatedEmail({ email, label = "Email us", className, ...rest }: ObfuscatedEmailProps) {
  const href = useMemo(() => {
    const [user, domain] = email.split("@");
    if (!user || !domain) return "#";
    // Percent-encode @ so scrapers do not see a contiguous mailto:address
    return `mailto:${user}%40${domain}`;
  }, [email]);

  const display = useMemo(() => {
    const [user, domain] = email.split("@");
    if (!user || !domain) return label;
    return (
      <>
        <span className="sr-only">{label}</span>
        <span aria-hidden="true">
          {user}
          <span>&#64;</span>
          {domain}
        </span>
      </>
    );
  }, [email, label]);

  return (
    <a href={href} className={className} {...rest}>
      {display}
    </a>
  );
}
