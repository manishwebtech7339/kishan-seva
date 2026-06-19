import Link from "next/link";
import type { ReactNode } from "react";

import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "blockquote"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "separator" };

function parseBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trimEnd();

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2],
      });
      index += 1;
      continue;
    }

    if (line === "---") {
      blocks.push({ type: "separator" });
      index += 1;
      continue;
    }

    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (index < lines.length && lines[index].startsWith(">")) {
        quoteLines.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    if (line.startsWith("|") && lines[index + 1]?.match(/^\|?[\s:|-]+\|/)) {
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        const cells = lines[index]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((cell) => cell.trim());
        if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) {
          rows.push(cells);
        }
        index += 1;
      }
      blocks.push({ type: "table", rows });
      continue;
    }

    const paragraph: string[] = [line.trim()];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,4})\s+/.test(lines[index]) &&
      !lines[index].startsWith(">") &&
      !/^[-*]\s+/.test(lines[index]) &&
      !/^\d+\.\s+/.test(lines[index]) &&
      !lines[index].trim().startsWith("|") &&
      lines[index].trim() !== "---"
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

function renderInline(text: string, locale: AppLocale): ReactNode[] {
  const tokens =
    /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokens.exec(text))) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      const href = match[3];
      const isExternal = /^https?:\/\//.test(href);
      const resolvedHref =
        href.startsWith("/") && !href.startsWith(`/${locale}/`)
          ? localizePathname(href, locale)
          : href;
      nodes.push(
        <Link
          key={`${match.index}-${href}`}
          href={resolvedHref}
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
          {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {match[2]}
        </Link>,
      );
    } else if (match[4]) {
      nodes.push(<strong key={match.index}>{match[4]}</strong>);
    } else if (match[5]) {
      nodes.push(<code key={match.index}>{match[5]}</code>);
    } else if (match[6]) {
      nodes.push(<em key={match.index}>{match[6]}</em>);
    }

    lastIndex = tokens.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function MarkdownArticle({
  markdown,
  locale,
}: {
  markdown: string;
  locale: AppLocale;
}) {
  const blocks = parseBlocks(markdown);

  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;

        if (block.type === "heading") {
          if (block.level === 1) {
            return null;
          }
          if (block.level === 2) {
            return (
              <h2 key={key} className="pt-7 text-2xl leading-tight sm:text-3xl">
                {renderInline(block.text, locale)}
              </h2>
            );
          }
          if (block.level === 3) {
            return (
              <h3 key={key} className="pt-4 text-xl leading-snug">
                {renderInline(block.text, locale)}
              </h3>
            );
          }
          return (
            <h4 key={key} className="pt-2 text-base leading-snug">
              {renderInline(block.text, locale)}
            </h4>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p
              key={key}
              className="text-[15px] leading-8 text-foreground/80 sm:text-base"
            >
              {renderInline(block.text, locale)}
            </p>
          );
        }

        if (block.type === "blockquote") {
          const title = block.lines.find((line) => line.startsWith("## "));
          const body = block.lines
            .filter((line) => !line.startsWith("## "))
            .join(" ");
          return (
            <aside
              key={key}
              className="rounded-[2rem] border border-primary/15 bg-primary/5 p-5 sm:p-6"
            >
              {title ? (
                <h2 className="text-lg text-primary">
                  {title.replace(/^##\s+/, "")}
                </h2>
              ) : null}
              {body ? (
                <p className="mt-2 text-sm leading-7 text-foreground/75 sm:text-base">
                  {renderInline(body, locale)}
                </p>
              ) : null}
            </aside>
          );
        }

        if (block.type === "ul" || block.type === "ol") {
          const List = block.type === "ul" ? "ul" : "ol";
          return (
            <List
              key={key}
              className={
                block.type === "ul"
                  ? "ml-5 list-disc space-y-2.5"
                  : "ml-5 list-decimal space-y-2.5"
              }
            >
              {block.items.map((item, itemIndex) => (
                <li
                  key={`${key}-${itemIndex}`}
                  className="pl-1 text-[15px] leading-7 text-foreground/80 sm:text-base"
                >
                  {renderInline(item, locale)}
                </li>
              ))}
            </List>
          );
        }

        if (block.type === "table") {
          const [head, ...body] = block.rows;
          return (
            <div key={key} className="overflow-x-auto rounded-3xl border">
              <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                <thead className="bg-primary/8">
                  <tr>
                    {head?.map((cell, cellIndex) => (
                      <th
                        key={`${key}-head-${cellIndex}`}
                        className="border-b px-4 py-3 font-semibold"
                      >
                        {renderInline(cell, locale)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((row, rowIndex) => (
                    <tr key={`${key}-row-${rowIndex}`} className="even:bg-muted/35">
                      {row.map((cell, cellIndex) => (
                        <td
                          key={`${key}-${rowIndex}-${cellIndex}`}
                          className="border-b px-4 py-3 align-top leading-6 last:border-b-0"
                        >
                          {renderInline(cell, locale)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return <hr key={key} className="my-8 border-border" />;
      })}
    </div>
  );
}
