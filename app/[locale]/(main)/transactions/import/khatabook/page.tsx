import { getTranslations } from "next-intl/server";

import KhatabookImportClient from "@/app/[locale]/(main)/transactions/import/khatabook/KhatabookImportClient";
import MobileContainer from "@/components/shared/MobileContainer";

export default async function KhatabookImportPage() {
  const t = await getTranslations("KhatabookImport");

  return (
    <MobileContainer>
      <div className="flex flex-1 flex-col gap-4">
        <header className="space-y-2 px-1">
          <p className="text-sm font-medium text-primary">{t("eyebrow")}</p>
          <div className="space-y-1">
            <h1 className="text-2xl">{t("title")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>
        </header>

        <KhatabookImportClient />
      </div>
    </MobileContainer>
  );
}
