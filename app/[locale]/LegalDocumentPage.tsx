import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type LegalSection = {
  title: string;
  body: string[];
};

type LegalDocumentPageProps = {
  namespace: "privacy" | "terms";
};

export default async function LegalDocumentPage({
  namespace,
}: LegalDocumentPageProps) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations(`Legal.${namespace}`);
  const sections = t.raw("sections") as LegalSection[];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,rgba(242,252,236,0.9),rgba(255,255,255,1)_26%,rgba(255,249,232,0.92)_100%)] text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href={localizePathname("/", locale)}
            aria-label="Kisan Kalyan"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="grid size-10 shrink-0 place-content-center rounded-2xl bg-secondary/35 ring-1 ring-secondary/40">
              <Image
                src="/logo.webp"
                alt="Kisan Kalyan"
                width={40}
                height={40}
                priority
              />
            </div>
            <span className="truncate font-semibold text-primary">
              Kisan Kalyan
            </span>
          </Link>

          <Link
            href={localizePathname("/", locale)}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
            {t("back")}
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pb-14 pt-8 sm:px-6 sm:pt-10">
        <section className="space-y-4">
          <Badge
            variant="secondary"
            className="rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
          >
            {t("eyebrow")}
          </Badge>
          <div className="space-y-3">
            <h1 className="text-3xl leading-tight sm:text-4xl">{t("title")}</h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
              {t("description")}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("lastUpdated")}
            </p>
          </div>
        </section>

        <div className="mt-8 space-y-4">
          {sections.map((section) => (
            <Card key={section.title} className="border-border/70 shadow-sm">
              <CardContent className="space-y-3 py-5">
                <h2 className="text-lg">{section.title}</h2>
                <div className="space-y-3">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-7 text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
