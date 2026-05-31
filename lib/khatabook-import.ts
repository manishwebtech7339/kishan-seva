import { createRequire } from "node:module";
import { z } from "zod/v3";

import type { TransactionType } from "@/lib/types";

export const khatabookImportTypeValues = ["youGave", "youGot"] as const;

export type KhatabookImportType = (typeof khatabookImportTypeValues)[number];

export type KhatabookPreviewRecord = {
  id: string;
  name: string;
  date: string;
  amount: number;
  type: KhatabookImportType;
  note: string;
};

type PdfTextItem = {
  str: string;
  width: number;
  transform: [number, number, number, number, number, number];
};

type PositionedTextItem = {
  page: number;
  text: string;
  x: number;
  y: number;
  width: number;
};

type PdfAnnotation = {
  subtype?: string;
  url?: string;
  unsafeUrl?: string;
  rect?: [number, number, number, number];
};

type PositionedAnnotation = {
  page: number;
  url: string;
  x: number;
  y: number;
};

type PositionedLine = {
  page: number;
  y: number;
  items: PositionedTextItem[];
};

type ColumnKey = "date" | "name" | "details" | "debit" | "credit";

type Column = {
  key: ColumnKey;
  start: number;
  end: number;
  textStart: number;
  textEnd: number;
};

type PageColumns = {
  page: number;
  columns: Column[];
};

type ParsedRow = KhatabookPreviewRecord & {
  page: number;
};

const monthNumbers: Record<string, string> = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

const amountPattern = /^\d{1,3}(?:,\d{2,3})*(?:\.\d{2})$|^\d+(?:\.\d{2})$/;
const datePattern = /^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/;
const monthHeadingPattern =
  /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/;

const fullMonthToShort: Record<string, keyof typeof monthNumbers> = {
  January: "Jan",
  February: "Feb",
  March: "Mar",
  April: "Apr",
  May: "May",
  June: "Jun",
  July: "Jul",
  August: "Aug",
  September: "Sep",
  October: "Oct",
  November: "Nov",
  December: "Dec",
};

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as typeof import("pdf-parse");

export const khatabookImportRecordSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.coerce.number().positive(),
  type: z.enum(khatabookImportTypeValues),
  note: z.string().trim().max(500).optional().default(""),
});

export const khatabookImportRequestSchema = z.object({
  records: z.array(khatabookImportRecordSchema).min(1),
});

export type KhatabookImportRequest = z.infer<
  typeof khatabookImportRequestSchema
>;

export function mapKhatabookTypeToTransactionType(
  type: KhatabookImportType,
): TransactionType {
  return type === "youGave" ? "expense" : "income";
}

export async function parseKhatabookPdf(
  pdfBuffer: Buffer,
): Promise<KhatabookPreviewRecord[]> {
  const positionedItems: PositionedTextItem[] = [];
  const positionedAnnotations: PositionedAnnotation[] = [];
  let pageNumber = 0;

  await pdfParse(pdfBuffer, {
    pagerender: async (pageData) => {
      pageNumber += 1;
      const textContent = await pageData.getTextContent({
        normalizeWhitespace: true,
        disableCombineTextItems: false,
      });

      for (const item of textContent.items as PdfTextItem[]) {
        const text = item.str.trim();

        if (!text) {
          continue;
        }

        positionedItems.push({
          page: pageNumber,
          text,
          x: item.transform[4],
          y: item.transform[5],
          width: item.width,
        });
      }

      const annotations = await pageData.getAnnotations().catch(() => []);

      for (const annotation of annotations as PdfAnnotation[]) {
        const url = annotation.url || annotation.unsafeUrl;

        if (!url || !annotation.rect || !isHttpUrl(url)) {
          continue;
        }

        const [x1, y1, x2, y2] = annotation.rect;

        positionedAnnotations.push({
          page: pageNumber,
          url,
          x: (x1 + x2) / 2,
          y: (y1 + y2) / 2,
        });
      }

      return textContent.items.map((item) => item.str).join(" ");
    },
  });

  const rows = parsePositionedItems(positionedItems, positionedAnnotations);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    date: row.date,
    amount: row.amount,
    type: row.type,
    note: row.note,
  }));
}

export function parsePositionedItems(
  positionedItems: PositionedTextItem[],
  positionedAnnotations: PositionedAnnotation[] = [],
): ParsedRow[] {
  const lines = groupItemsIntoLines(positionedItems);
  const pageColumns = getPageColumns(lines);
  const rows: ParsedRow[] = [];
  let currentYear: string | null = null;

  const rowLines = lines.filter((line) => {
    const columns = getColumnsForPage(pageColumns, line.page);

    if (!columns) {
      return false;
    }

    const dateValue = getColumnText(line.items, columns, "date");

    return datePattern.test(dateValue);
  });

  for (const line of lines) {
    const lineText = getLineText(line);
    const monthHeading = monthHeadingPattern.exec(lineText);

    if (monthHeading) {
      currentYear = monthHeading[2];
      continue;
    }

    const columns = getColumnsForPage(pageColumns, line.page);

    if (!columns || !currentYear) {
      continue;
    }

    const dateValue = getColumnText(line.items, columns, "date");
    const dateMatch = datePattern.exec(dateValue);

    if (!dateMatch) {
      continue;
    }

    const rowBounds = getRowBounds(rowLines, line);
    const rowItems = getItemsInRow(lines, line.page, rowBounds);
    const debitValue = getColumnText(rowItems, columns, "debit");
    const creditValue = getColumnText(rowItems, columns, "credit");
    const debitAmount = amountPattern.test(debitValue)
      ? parseAmount(debitValue)
      : null;
    const creditAmount = amountPattern.test(creditValue)
      ? parseAmount(creditValue)
      : null;
    const amount = debitAmount ?? creditAmount;

    if (!amount) {
      continue;
    }

    const name = getColumnText(rowItems, columns, "name");

    if (!name || !Number.isFinite(amount) || amount <= 0) {
      continue;
    }

    const day = dateMatch[1].padStart(2, "0");
    const month = monthNumbers[dateMatch[2]];
    const detailsText = getColumnText(rowItems, columns, "details");
    const detailsLink = getDetailsLink(
      positionedAnnotations,
      line.page,
      rowBounds,
      columns,
    );

    rows.push({
      id: `kb-${line.page}-${Math.round(line.y)}-${rows.length}`,
      name,
      date: `${currentYear}-${month}-${day}`,
      amount,
      type: debitAmount !== null ? "youGave" : "youGot",
      note: detailsText || detailsLink || "",
      page: line.page,
    });
  }

  return rows;
}

function groupItemsIntoLines(items: PositionedTextItem[]): PositionedLine[] {
  const sortedItems = [...items].sort((first, second) => {
    if (first.page !== second.page) {
      return first.page - second.page;
    }

    if (Math.abs(first.y - second.y) > 2) {
      return second.y - first.y;
    }

    return first.x - second.x;
  });

  const lines: PositionedLine[] = [];

  for (const item of sortedItems) {
    const existingLine = lines.find(
      (line) => line.page === item.page && Math.abs(line.y - item.y) <= 2,
    );

    if (existingLine) {
      existingLine.items.push(item);
      existingLine.y =
        (existingLine.y * (existingLine.items.length - 1) + item.y) /
        existingLine.items.length;
      continue;
    }

    lines.push({
      page: item.page,
      y: item.y,
      items: [item],
    });
  }

  return lines
    .map((line) => ({
      ...line,
      items: line.items.sort((first, second) => first.x - second.x),
    }))
    .sort((first, second) => {
      if (first.page !== second.page) {
        return first.page - second.page;
      }

      return second.y - first.y;
    });
}

function getLineText(line: PositionedLine) {
  return line.items.map((item) => item.text).join(" ").replace(/\s+/g, " ");
}

function parseAmount(value: string) {
  return Number(value.replace(/,/g, ""));
}

function getPageColumns(lines: PositionedLine[]): PageColumns[] {
  return lines
    .map((line) => {
      const headerItems = line.items
        .map((item) => ({
          item,
          key: getColumnKeyFromHeader(item.text),
        }))
        .filter(
          (entry): entry is { item: PositionedTextItem; key: ColumnKey } =>
            entry.key !== null,
        );

      const foundKeys = new Set(headerItems.map((entry) => entry.key));

      if (
        !foundKeys.has("date") ||
        !foundKeys.has("name") ||
        !foundKeys.has("details") ||
        !foundKeys.has("debit") ||
        !foundKeys.has("credit")
      ) {
        return null;
      }

      const starts = headerItems
        .sort((first, second) => first.item.x - second.item.x)
        .map((entry) => ({
          key: entry.key,
          x: entry.item.x,
        }));

      const columns = starts.map((entry, index) => {
        const previous = starts[index - 1];
        const next = starts[index + 1];

        return {
          key: entry.key,
          start: previous ? (previous.x + entry.x) / 2 : Number.NEGATIVE_INFINITY,
          end: next ? (entry.x + next.x) / 2 : Number.POSITIVE_INFINITY,
          textStart: previous ? entry.x : Number.NEGATIVE_INFINITY,
          textEnd: next ? next.x : Number.POSITIVE_INFINITY,
        };
      });

      return {
        page: line.page,
        columns,
      };
    })
    .filter((columns): columns is PageColumns => columns !== null);
}

function getColumnKeyFromHeader(value: string): ColumnKey | null {
  const normalizedValue = value.toLowerCase();

  if (normalizedValue === "date") {
    return "date";
  }

  if (normalizedValue === "name") {
    return "name";
  }

  if (normalizedValue === "details") {
    return "details";
  }

  if (normalizedValue.startsWith("debit")) {
    return "debit";
  }

  if (normalizedValue.startsWith("credit")) {
    return "credit";
  }

  return null;
}

function getColumnsForPage(pageColumns: PageColumns[], page: number) {
  return pageColumns.find((entry) => entry.page === page)?.columns ?? null;
}

function getColumnText(
  items: PositionedTextItem[],
  columns: Column[],
  key: ColumnKey,
) {
  return items
    .filter((item) => isItemInColumn(item, columns, key))
    .filter((item) => key !== "details" || !amountPattern.test(item.text))
    .filter(
      (item) =>
        (key !== "debit" && key !== "credit") || amountPattern.test(item.text),
    )
    .sort((first, second) => {
      if (Math.abs(first.y - second.y) > 2) {
        return second.y - first.y;
      }

      return first.x - second.x;
    })
    .map((item) => item.text)
    .join(" ")
    .replace(/\u0000/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getColumnForItem(item: PositionedTextItem, columns: Column[]) {
  const center = item.x + item.width / 2;

  return (
    columns.find((column) => center >= column.start && center < column.end) ??
    null
  );
}

function isItemInColumn(
  item: PositionedTextItem,
  columns: Column[],
  key: ColumnKey,
) {
  if (key === "debit" || key === "credit") {
    return getColumnForItem(item, columns)?.key === key;
  }

  const column = columns.find((entry) => entry.key === key);

  return (
    column !== undefined && item.x >= column.textStart && item.x < column.textEnd
  );
}

function getRowBounds(rowLines: PositionedLine[], currentLine: PositionedLine) {
  const pageRowLines = rowLines
    .filter((line) => line.page === currentLine.page)
    .sort((first, second) => second.y - first.y);
  const currentIndex = pageRowLines.findIndex((line) => line === currentLine);
  const previousLine = pageRowLines[currentIndex - 1];
  const nextLine = pageRowLines[currentIndex + 1];

  return {
    top: Math.min(
      previousLine ? (previousLine.y + currentLine.y) / 2 : currentLine.y + 20,
      currentLine.y + 20,
    ),
    bottom: Math.max(
      nextLine ? (currentLine.y + nextLine.y) / 2 : currentLine.y - 20,
      currentLine.y - 20,
    ),
  };
}

function getItemsInRow(
  lines: PositionedLine[],
  page: number,
  bounds: { top: number; bottom: number },
) {
  return lines
    .filter(
      (line) =>
        line.page === page && line.y <= bounds.top && line.y > bounds.bottom,
    )
    .flatMap((line) => line.items);
}

function getDetailsLink(
  annotations: PositionedAnnotation[],
  page: number,
  bounds: { top: number; bottom: number },
  columns: Column[],
) {
  const detailsColumn = columns.find((column) => column.key === "details");

  if (!detailsColumn) {
    return "";
  }

  return (
    annotations.find(
      (annotation) =>
        annotation.page === page &&
        annotation.y <= bounds.top &&
        annotation.y > bounds.bottom &&
        annotation.x >= detailsColumn.textStart &&
        annotation.x < detailsColumn.textEnd,
    )?.url ?? ""
  );
}

function isHttpUrl(value: string) {
  return value.startsWith("https://") || value.startsWith("http://");
}

export function isMonthHeading(value: string) {
  const match = monthHeadingPattern.exec(value);

  if (!match) {
    return false;
  }

  return fullMonthToShort[match[1]] !== undefined;
}
