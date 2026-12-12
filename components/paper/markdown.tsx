import type { ComponentProps } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

function Heading({
  level,
  id,
  children,
}: {
  level: 2 | 3 | 4;
  id?: string;
  children?: React.ReactNode;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={cn(
        "group relative font-serif font-semibold tracking-tight",
        level === 2 && "mt-14 mb-4 border-t pt-8 text-3xl",
        level === 3 && "mt-9 mb-3 text-xl",
        level === 4 && "mt-6 mb-2 text-lg",
      )}
    >
      {children}
      {id ? (
        <a
          href={`#${id}`}
          aria-label="Link to this section"
          className="ml-2 text-muted-foreground no-underline opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      ) : null}
    </Tag>
  );
}

const components: Components = {
  h2: ({ id, children }) => <Heading level={2} id={id}>{children}</Heading>,
  h3: ({ id, children }) => <Heading level={3} id={id}>{children}</Heading>,
  h4: ({ id, children }) => <Heading level={4} id={id}>{children}</Heading>,
  p: ({ children }) => <p className="my-4 max-w-[68ch] leading-7">{children}</p>,
  ul: ({ children }) => <ul className="my-4 max-w-[68ch] list-disc space-y-2 pl-6 leading-7">{children}</ul>,
  ol: ({ children }) => <ol className="my-4 max-w-[68ch] list-decimal space-y-3 pl-6 leading-7">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  hr: () => <hr className="my-10" />,
  blockquote: ({ children }) => (
    <blockquote className="my-6 max-w-[68ch] rounded-r-lg border-l-4 border-l-bridge-mid bg-card px-5 py-1 text-[0.95em] [&_p]:my-3">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const external = typeof href === "string" && /^https?:/.test(href);
    return (
      <a
        href={href}
        className="break-words text-theology-text underline decoration-1 underline-offset-4 hover:decoration-2"
        {...(external ? { rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
  code: ({ children }) => (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
  ),
  // Wide tables scroll inside their own region instead of breaking the page.
  table: ({ children }) => (
    <div
      role="region"
      tabIndex={0}
      aria-label="Table (scrollable)"
      className="my-6 overflow-x-auto rounded-lg border bg-card"
    >
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
  th: ({ children, style }) => (
    <th scope="col" style={style} className="border-b px-3 py-2 align-bottom font-semibold">
      {children}
    </th>
  ),
  td: ({ children, style }) => (
    <td style={style} className="border-b px-3 py-2 align-top leading-snug">
      {children}
    </td>
  ),
  tr: ({ children }) => <tr className="last:[&>td]:border-b-0">{children}</tr>,
};

export function Markdown({
  children,
  className,
}: { children: string; className?: string } & Pick<ComponentProps<"div">, "id">) {
  return (
    <div className={cn("text-[1.0625rem] text-foreground", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
