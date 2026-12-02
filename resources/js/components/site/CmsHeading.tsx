import type { ElementType, ReactNode } from "react";

export type HeadingTagName = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span";

type CmsHeadingProps = {
  tag?: string | null;
  fallback?: HeadingTagName;
  className?: string;
  children: ReactNode;
};

const ALLOWED: HeadingTagName[] = ["h1", "h2", "h3", "h4", "h5", "h6", "span"];

export function resolveHeadingTag(
  tag?: string | null,
  fallback: HeadingTagName = "h2",
): HeadingTagName {
  const normalized = (tag ?? "").toLowerCase().trim();
  return (ALLOWED.includes(normalized as HeadingTagName)
    ? normalized
    : fallback) as HeadingTagName;
}

export function CmsHeading({
  tag,
  fallback = "h2",
  className,
  children,
}: CmsHeadingProps) {
  const Tag = resolveHeadingTag(tag, fallback) as ElementType;
  return <Tag className={className}>{children}</Tag>;
}
