"use client";

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  CloudUploadIcon,
  Delete02Icon,
  DatabaseImportIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/formatCurrency";
import type { ApiResponse } from "@/lib/common/api-response";
import type { KhatabookParseResponseData } from "@/app/api/users/transactions/import/khatabook/parse/route";
import type { KhatabookImportResponseData } from "@/app/api/users/transactions/import/khatabook/route";
import type {
  KhatabookImportType,
  KhatabookPreviewRecord,
} from "@/lib/khatabook-import";
import { cn } from "@/lib/utils";

type EditableRecord = KhatabookPreviewRecord & {
  selected: boolean;
};

const maxPdfSize = 8 * 1024 * 1024;

export default function KhatabookImportClient() {
  const t = useTranslations("KhatabookImport");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [records, setRecords] = useState<EditableRecord[]>([]);
  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const selectedRecords = records.filter((record) => record.selected);
  const hasRecords = records.length > 0;
  const allSelected =
    records.length > 0 && records.every((record) => record.selected);

  const summary = useMemo(() => {
    return records.reduce(
      (totals, record) => {
        if (record.type === "youGave") {
          totals.given += Number(record.amount) || 0;
        } else {
          totals.received += Number(record.amount) || 0;
        }

        return totals;
      },
      {
        found: records.length,
        given: 0,
        received: 0,
      },
    );
  }, [records]);

  function validateFile(file: File) {
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.error(t("toast.onlyPdf"));
      return false;
    }

    if (file.size <= 0 || file.size > maxPdfSize) {
      toast.error(t("toast.maxSize"));
      return false;
    }

    return true;
  }

  async function parseFile(file: File) {
    if (!validateFile(file)) {
      return;
    }

    setIsParsing(true);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "/api/users/transactions/import/khatabook/parse",
        {
          method: "POST",
          body: formData,
        },
      );
      const result =
        (await response.json().catch(() => null)) as ApiResponse<KhatabookParseResponseData> | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || t("toast.extractFailed"));
      }

      setRecords(
        result.data.records.map((record) => ({
          ...record,
          selected: true,
        })),
      );
      toast.success(t("toast.extracted", { count: result.data.records.length }));
    } catch (error) {
      setRecords([]);
      toast.error(
        error instanceof Error ? error.message : t("toast.extractFailed"),
      );
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      void parseFile(file);
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      void parseFile(file);
    }
  }

  function updateRecord(
    recordId: string,
    values: Partial<Omit<EditableRecord, "id">>,
  ) {
    setRecords((currentRecords) =>
      currentRecords.map((record) =>
        record.id === recordId ? { ...record, ...values } : record,
      ),
    );
  }

  function removeRecord(recordId: string) {
    setRecords((currentRecords) =>
      currentRecords.filter((record) => record.id !== recordId),
    );
  }

  function toggleAllSelected() {
    const nextSelected = !allSelected;
    setRecords((currentRecords) =>
      currentRecords.map((record) => ({
        ...record,
        selected: nextSelected,
      })),
    );
  }

  async function importTransactions() {
    const validSelectedRecords = selectedRecords.filter(
      (record) =>
        record.name.trim() &&
        record.date &&
        Number(record.amount) > 0 &&
        (record.type === "youGave" || record.type === "youGot"),
    );

    if (validSelectedRecords.length === 0) {
      toast.error(t("toast.selectRecords"));
      return;
    }

    setIsImporting(true);

    try {
      const response = await fetch("/api/users/transactions/import/khatabook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          records: validSelectedRecords.map((record) => ({
            id: record.id,
            name: record.name,
            date: record.date,
            amount: record.amount,
            type: record.type,
            note: record.note,
          })),
        }),
      });
      const result =
        (await response.json().catch(() => null)) as ApiResponse<KhatabookImportResponseData> | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || t("toast.importFailed"));
      }

      toast.success(result.message);
      setRecords([]);
      setFileName("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("toast.importFailed"),
      );
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="space-y-4">

      {hasRecords ?
     null :
      <Card className="py-0">
        <CardContent className="space-y-4 p-4">
          <div
            className={cn(
              "flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors",
              isDragging && "border-primary bg-primary/5",
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <HugeiconsIcon icon={CloudUploadIcon} size={24} />
            </div>
            <h2 className="text-base font-semibold">{t("upload.title")}</h2>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {t("upload.description")}
            </p>
            {fileName ? (
              <Badge variant="secondary" className="mt-3 max-w-full truncate">
                {fileName}
              </Badge>
            ) : null}
            <Button
              type="button"
              className="mt-4"
              disabled={isParsing || isImporting}
              onClick={() => fileInputRef.current?.click()}
            >
              <HugeiconsIcon icon={CloudUploadIcon} size={18} />
              {isParsing ? t("upload.extracting") : t("upload.chooseFile")}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>
        </CardContent>
      </Card>
      }

      {hasRecords ? (
        <div className="relative space-y-4">
          <div className="grid gap-3 grid-cols-1">
            <SummaryCard label={t("summary.totalRecords")} value={summary.found} />
            <SummaryCard
              label={t("summary.totalGiven")}
              value={formatCurrency({ amount: summary.given })}
            />
            <SummaryCard
              label={t("summary.totalReceived")}
              value={formatCurrency({ amount: summary.received })}
            />
          </div>

          <Card className="py-0">
            <CardContent className="space-y-4 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg">{t("preview.title")}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t("preview.selected", {
                      count: selectedRecords.length,
                      total: records.length,
                    })}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={toggleAllSelected}
                >
                  {allSelected ? t("preview.deselectAll") : t("preview.selectAll")}
                </Button>
              </div>

              <div className="space-y-3">
                {records.map((record, index) => (
                  <div
                    key={record.id}
                    className="rounded-xl border bg-background p-3"
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-sm font-medium">
                        <Checkbox
                          checked={record.selected}
                          onCheckedChange={(checked) =>
                            updateRecord(record.id, {
                              selected: checked === true,
                            })
                          }
                        />
                        {t("preview.record", { number: index + 1 })}
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground"
                        aria-label={t("preview.remove")}
                        onClick={() => removeRecord(record.id)}
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <FieldControl label={t("columns.name")}>
                        <Input
                          value={record.name}
                          onChange={(event) =>
                            updateRecord(record.id, {
                              name: event.target.value,
                            })
                          }
                        />
                      </FieldControl>
                      <FieldControl label={t("columns.date")}>
                        <Input
                          type="date"
                          value={record.date}
                          onChange={(event) =>
                            updateRecord(record.id, {
                              date: event.target.value,
                            })
                          }
                        />
                      </FieldControl>
                      <FieldControl label={t("columns.amount")}>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={record.amount}
                          onChange={(event) =>
                            updateRecord(record.id, {
                              amount: Number(event.target.value),
                            })
                          }
                        />
                      </FieldControl>
                      <FieldControl label={t("columns.type")}>
                        <Select
                          value={record.type}
                          onValueChange={(value) =>
                            updateRecord(record.id, {
                              type: value as KhatabookImportType,
                            })
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="youGave">
                              {t("types.youGave")}
                            </SelectItem>
                            <SelectItem value="youGot">
                              {t("types.youGot")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FieldControl>
                      <div className="sm:col-span-2">
                        <FieldControl label={t("columns.note")}>
                          <Textarea
                            value={record.note}
                            rows={2}
                            onChange={(event) =>
                              updateRecord(record.id, {
                                note: event.target.value,
                              })
                            }
                          />
                        </FieldControl>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

             
            </CardContent>
          </Card>
          <div className="sticky bottom-[-16px] bg-background p-4">

           <Button
                type="button"
                className="w-full"
                disabled={isImporting || selectedRecords.length === 0}
                onClick={() => void importTransactions()}
              >
                {isImporting ? (
                  <HugeiconsIcon icon={Cancel01Icon} size={18} />
                ) : (
                  <HugeiconsIcon icon={DatabaseImportIcon} size={18} />
                )}
                {isImporting ? t("importing") : t("import")}
              </Button>
                </div>
        </div>
      ) : null}
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <Card className="py-0">
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}

function FieldControl({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
