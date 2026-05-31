declare module "pdf-parse" {
  type PdfTextItem = {
    str: string;
    width: number;
    height: number;
    transform: [number, number, number, number, number, number];
  };

  type PdfPageData = {
    getTextContent: (options?: {
      normalizeWhitespace?: boolean;
      disableCombineTextItems?: boolean;
    }) => Promise<{ items: PdfTextItem[] }>;
    getAnnotations: () => Promise<
      {
        subtype?: string;
        url?: string;
        unsafeUrl?: string;
        rect?: [number, number, number, number];
      }[]
    >;
  };

  type PdfParseOptions = {
    pagerender?: (pageData: PdfPageData) => Promise<string> | string;
    max?: number;
  };

  type PdfParseResult = {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown> | null;
    text: string;
    version: string;
  };

  function pdfParse(
    dataBuffer: Buffer | Uint8Array,
    options?: PdfParseOptions,
  ): Promise<PdfParseResult>;

  export = pdfParse;
}
