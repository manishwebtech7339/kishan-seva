import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Add01Icon,
  ArrowRight01Icon,
  CornIcon,
  Location01Icon,
  Notification03Icon,
  Plant01Icon,
  Settings02Icon,
  Store04Icon,
  ToolsIcon,
  TransactionHistoryIcon,
  WaterPumpIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer"; 
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ShopCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import Image from "next/image";

export type MyShopItem = {
  id: string;
  name: string;
  address: string;
  categories: ShopCategory[];
  image: string | null;
};

type MyShopsProps = {
  shops: MyShopItem[];
  userLabel: string;
};

const categoryMeta: Record<
  ShopCategory,
  {
    icon: typeof Plant01Icon;
    badgeClassName: string;
  }
> = {
  seeds: {
    icon: Plant01Icon,
    badgeClassName: "bg-secondary text-secondary-foreground",
  },
  fertilizer: {
    icon: CornIcon,
    badgeClassName: "bg-primary/10 text-primary",
  },
  tools: {
    icon: ToolsIcon,
    badgeClassName: "bg-accent text-accent-foreground",
  },
  irrigation: {
    icon: WaterPumpIcon,
    badgeClassName: "bg-muted text-foreground",
  },
};
 

export default async function MyShops({ shops, userLabel }: MyShopsProps) {
  const [t, categoryT] = await Promise.all([
    getTranslations("ShopManager"),
    getTranslations("AuthProfile.shop.categories"),
  ]);
 
  return (
    <MobileContainer
       header={
             <MobileTopHeader
               title={t("title")}
               leading={
                 <Image src={"/logo.webp"} alt="kisankalyan" width={30} height={30} priority/>
               }
               actions={
                 <>
                   <Button
                     type="button"
                     variant="ghost"
                     size="icon-sm"
                     disabled
                     aria-label={"notifications"}
                   >
                     <HugeiconsIcon icon={Notification03Icon} size={18} />
                   </Button>
                   <Button asChild variant="ghost" size="icon-sm">
                     <Link href="/profile" aria-label={"settings"}>
                       <HugeiconsIcon icon={Settings02Icon} size={18} />
                     </Link>
                   </Button>
                 </>
               }
             />
           }
           bottomBar={<MobileBottomNavbar />}
           contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
          >  
      <div className="flex flex-1 flex-col gap-5">
        <section className="space-y-3 px-1">
          <small className="font-semibold uppercase tracking-widest text-primary">
            {t("eyebrow")}
          </small>

          <div className="space-y-1">
            <h1 className="leading-none">{t("title")}</h1>
            <p className="text-muted-foreground">{t("intro")}</p>
          </div>

{shops.length > 0 &&
          <div className="flex items-center gap-2 pt-1">
            <Badge variant="secondary" className="h-6 px-2.5 font-semibold">
              {t("shopCount", { count: shops.length })}
            </Badge>
          </div>
}
        </section>

        <Button asChild>
          <Link href="/my-shops/new">
            <HugeiconsIcon icon={Add01Icon} size={20} />
            {t("addShop")}
          </Link>
        </Button>

        {shops.length === 0 ? (
          <Card >
            <CardContent className="space-y-4 text-center">
              <div className="mx-auto grid size-16 place-content-center rounded-full bg-secondary/35 text-secondary-foreground">
                <HugeiconsIcon icon={Store04Icon} size={24} />
              </div>
              <div className="space-y-2">
                <h2>{t("empty.title")}</h2>
                <p className="text-muted-foreground">{t("empty.description")}</p>
              </div>
              <Button asChild className="w-full">
                <Link href="/my-shops/new">{t("empty.cta")}</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <section className="space-y-4">
            {shops.map((shop) => {
              const primaryCategory = shop.categories[0];
              const categoryBadges = shop.categories.slice(0, 3);

              return (
                <Card
                  key={shop.id}
                 
                >
                  <CardContent>
                    <div
                      className={cn(
                        "relative overflow-hidden rounded-2xl border border-border/60 bg-muted",
                      )}
                    >
                      <div className="aspect-[1.45/1]">
                        {shop.image ? (
                          <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{ backgroundImage: `url(${shop.image})` }}
                          />
                        ) : null}

                        <div className="absolute inset-0 bg-linear-to-t from-foreground/10 via-transparent to-background/25" />

                        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
                          <div className="grid size-11 place-content-center rounded-2xl bg-background/85 text-primary shadow-sm backdrop-blur-sm">
                            <HugeiconsIcon
                              icon={primaryCategory ? categoryMeta[primaryCategory].icon : Store04Icon}
                              size={20}
                            />
                          </div>

                          {/* <Badge className="h-6 bg-background/90 px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary shadow-sm">
                            {t("status.active")}
                          </Badge> */}
                        </div>

                        <div className="absolute inset-x-0 bottom-0 p-3">
                          <div className="flex items-end justify-between gap-3">
                            <div className="flex flex-wrap gap-2">
                              {categoryBadges.map((category) => (
                                <Badge
                                  key={category}
                                  className={cn(
                                     
                                    categoryMeta[category].badgeClassName,
                                  )}
                                >
                                  {categoryT(category)}
                                </Badge>
                              ))}
                            </div>

                           
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 px-2 pb-2 pt-4">
                      <div className="space-y-1.5">
                        <h2 className="text-xl leading-tight">{shop.name}</h2>
                        <div className="flex items-start gap-2 text-muted-foreground">
                          <HugeiconsIcon
                            icon={Location01Icon}
                            size={16}
                            className="mt-1.25 shrink-0"
                          />
                          <p className="text-sm">{shop.address}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Button asChild variant="outline" size={"sm"}>
                          <Link href={`/my-shops/${shop.id}`}>
                            {t("actions.edit")}
                          </Link>
                        </Button>

                        <Button asChild  size={"sm"}>
                          <Link href="/transactions">
                            <HugeiconsIcon icon={TransactionHistoryIcon} size={16} />
                            {t("actions.transactions")}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </section>
        )}

        {shops.length > 0 ? (
          <Card >
            <CardContent className="space-y-3 px-5 text-center">
              <div className="mx-auto grid size-14 place-content-center rounded-full bg-background text-primary shadow-sm ring-1 ring-border">
                <HugeiconsIcon icon={Add01Icon} size={22} />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl">{t("growth.title")}</h2>
                <p className="text-muted-foreground">{t("growth.description")}</p>
              </div>
              <Button asChild variant="link" className="mx-auto h-auto px-0 text-sm font-semibold">
                <Link href="/my-shops/new">
                  {t("growth.cta")}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        <section>
          <Card className="relative bg-secondary/30">
            <div className="absolute -bottom-14 right-[-1.75rem] size-36 rounded-full bg-background/45" />
            <CardContent className="relative space-y-4">
              <Badge className="h-7 bg-secondary-foreground px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
                {t("tip.eyebrow")}
              </Badge>

              <div className="max-w-[18rem] space-y-2">
                <h2>{t("tip.title")}</h2>
                <p className="text-foreground/70">{t("tip.description")}</p>
              </div>

              <Button asChild variant="secondary" className="px-6 font-semibold">
                <Link href="/my-shops/new">{t("tip.learnMore")}</Link>
              </Button>

              <Button
                asChild
                size="icon-lg"
                className="absolute bottom-5 right-5 rounded-full"
              >
                <Link href="/my-shops/new" aria-label={t("addShop")}>
                  <HugeiconsIcon icon={Add01Icon} size={24} />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </MobileContainer>
  );
}
