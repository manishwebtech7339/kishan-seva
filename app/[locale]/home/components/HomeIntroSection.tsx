import { getTranslations } from "next-intl/server";

function getGreetingName(name: string | null | undefined, fallback: string) {
  const trimmedName = name?.trim();

  if (!trimmedName) {
    return fallback;
  }

  return trimmedName.split(/\s+/)[0] ?? trimmedName;
}

type HomeIntroSectionProps = {
  userName: string | null | undefined;
};

export default async function HomeIntroSection({
  userName,
}: HomeIntroSectionProps) {
  const t = await getTranslations("Home");
  const greetingName = getGreetingName(userName, t("dashboard.greetingFallback"));

  return (
    <section className="space-y-2 px-1">
      <small className="font-black uppercase tracking-[0.18em] text-primary">
        {t("dashboard.welcome")}
      </small>
      <div className="space-y-2">
        <h1>{t("dashboard.greeting", { name: greetingName })}</h1>
        <p className="text-muted-foreground">{t("dashboard.subtitle")}</p>
      </div>
    </section>
  );
}
