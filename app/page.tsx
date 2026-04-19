import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ChartAverageIcon,
  MoneyBag01Icon,
  TractorIcon,
} from "@hugeicons/core-free-icons";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import MobileContainer from "@/components/shared/MobileContainer";

export default async function Home() {
  const t = await getTranslations("Home");

  return (
    <MobileContainer>
      <>
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-7 flex size-17 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-lg">
            <HugeiconsIcon
              aria-hidden="true"
              icon={TractorIcon}
              size={34}
              strokeWidth={2}
            />
            <span className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-md bg-[#ffb37b] text-[#6b2b00]">
              <HugeiconsIcon
                aria-hidden="true"
                icon={MoneyBag01Icon}
                size={18}
                strokeWidth={2}
              />
            </span>
          </div>

          <h1>{t("title")}</h1>
          <p className="text-muted-foreground">{t("tagline")}</p>
        </div>

        <div className="relative mt-7">
          <div className="overflow-hidden rounded-md border-4 shadow-xl shadow-primary/10">
            <Image
              src="/images/landing-page-banner.jpg"
              alt={t("heroImageAlt")}
              width={640}
              height={480}
              priority
              className="h-[250px] w-full object-cover"
            />
          </div>

          <div className="absolute -bottom-5 left-0 flex min-h-14 items-center gap-3 rounded-md bg-background px-4 shadow-xl">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary/20 text-primary">
              <HugeiconsIcon
                aria-hidden="true"
                icon={ChartAverageIcon}
                size={18}
                strokeWidth={2}
              />
            </span>
            <span className="text-left">
              <small className="block text-xs font-black uppercase text-muted-foreground">
                {t("liveYieldLabel")}
              </small>
              <span className="block text-xs font-black text-">
                {t("liveYieldValue")}
              </span>
            </span>
          </div>
        </div>

        <div className="mt-12 space-y-3">
          <Button className="w-full" asChild>
            <Link href="/auth/start">
              {t("getStarted")}
              <HugeiconsIcon
                aria-hidden="true"
                icon={ArrowRight01Icon}
                size={20}
                strokeWidth={2.25}
                className="ml-2"
              />
            </Link>
          </Button>

          <p className="pt-4 text-center text-xs font-black uppercase text-muted-foreground">
            {t("trustedBy")}
          </p>
        </div>
      </>
    </MobileContainer>
  );
}
