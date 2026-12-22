import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { Link } from "@/i18n/navigation";

const focusRing =
  "rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

const components: Components = {
  h1: ({ children }) => (
    <h1 className="font-brand text-display text-neutral-900 md:text-display-md lg:text-display-lg">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="pt-6 font-sans text-h3 font-bold text-fg">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="pt-2 font-sans text-h4 font-bold text-fg">{children}</h3>
  ),
  p: ({ children }) => <p className="font-sans text-body text-neutral-800">{children}</p>,
  ul: ({ children }) => (
    <ul className="flex list-disc flex-col gap-2 pl-6 font-sans text-body text-neutral-800">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-2 pl-6 font-sans text-body text-neutral-800">
      {children}
    </ol>
  ),
  strong: ({ children }) => <strong className="font-bold text-fg">{children}</strong>,
  code: ({ children }) => (
    <code className="rounded-sm bg-surface-sunken px-1 font-mono text-small text-fg">
      {children}
    </code>
  ),
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link href={href} className={`text-action underline underline-offset-2 ${focusRing}`}>
        {children}
      </Link>
    ) : (
      <a href={href} className={`[overflow-wrap:anywhere] text-action underline underline-offset-2 ${focusRing}`}>
        {children}
      </a>
    ),
  table: ({ children }) => (
    <table className="w-full border-collapse font-sans text-small text-neutral-800">
      {children}
    </table>
  ),
  th: ({ children }) => (
    <th scope="col" className="border-b border-line-strong px-2 py-2 text-left align-bottom font-bold text-fg">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-line px-2 py-2 align-top hyphens-auto [overflow-wrap:anywhere]">{children}</td>
  ),
};

// The texts come from the repository, not from users. react-markdown renders
// no raw HTML without rehype-raw, so a tag in a text shows as plain text.
export function LegalDocument({ markdown }: { markdown: string }) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-12 pt-7 md:px-10 lg:px-20 lg:pb-16 lg:pt-14">
      <article className="mx-auto flex max-w-[760px] flex-col gap-4">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {markdown}
        </ReactMarkdown>
      </article>
    </div>
  );
}
