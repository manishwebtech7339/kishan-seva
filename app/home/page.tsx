import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Notification03Icon,
  Shop,
  Settings02Icon,
  Store04Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
 
import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import SignOutButton from "@/components/shared/SignOutButton";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import { isUserProfileComplete } from "@/lib/common/auth";

export default async function HomePage() {
  const session = await checkSession();
  const tMeta = await getTranslations("Metadata");
  const t = await getTranslations("Home");
  const shellT = await getTranslations("AppShell.header");

  if (!session?.user) {
    redirect("/");
  }

  await dbConnect();
  const shops = await ShopModel.find({
      ownerId: session.user.id,
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .limit(3)
      .lean();

  if (!isUserProfileComplete(session.user)) {
    redirect("/profile?onboarding=true");
  }

 
  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={tMeta("title")}
       
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled
                aria-label={shellT("notifications")}
              >
                <HugeiconsIcon icon={Notification03Icon} size={18} />
              </Button>
              <Button asChild variant="ghost" size="icon-sm">
                <Link href="/profile" aria-label={shellT("settings")}>
                  <HugeiconsIcon icon={Settings02Icon} size={18} />
                </Link>
              </Button>
            </>
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
    >
      <div className="flex flex-1 flex-col gap-6">
        <div className="space-y-4">
          <Badge>{t("authenticated.readyBadge")}</Badge>
          <div className="space-y-2">
            <p className="text-lg font-semibold text-foreground">
              {t("authenticated.title", { name:tMeta("title") })}
            </p>
            <p className="text-muted-foreground">{t("authenticated.summary")}</p>
          </div>

          <div className="grid gap-3">
            <section className="rounded-3xl bg-muted p-4">
              <small className="font-black uppercase text-muted-foreground">
                {t("authenticated.phoneLabel")}
              </small>
              <p className="mt-1 font-semibold">{session.user.phone}</p>
            </section>

            {session.user.address ? (
              <section className="rounded-3xl bg-muted p-4">
                <small className="font-black uppercase text-muted-foreground">
                  {t("authenticated.addressLabel")}
                </small>
                <p className="mt-1 font-semibold">{session.user.address}</p>
              </section>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4">
          <Card className="rounded-[2rem] bg-primary/5">
            <CardHeader>
              <div className="grid size-12 place-content-center rounded-2xl bg-primary text-primary-foreground">
                <HugeiconsIcon icon={UserIcon} size={22} />
              </div>
              <CardTitle>{t("authenticated.profileCard.title")}</CardTitle>
              <CardDescription>{t("authenticated.profileCard.description")}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href="/profile">
                  {t("authenticated.profileCard.cta")}
                  <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="rounded-[2rem]">
            <CardHeader>
              <CardTitle>{t("authenticated.farmerCard.title")}</CardTitle>
              <CardDescription>{t("authenticated.farmerCard.description")}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="outline" className="w-full">
                <Link href="/profile">{t("authenticated.farmerCard.cta")}</Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="rounded-[2rem] bg-muted/40">
            <CardHeader>
              <CardTitle>{t("authenticated.transactionCard.title")}</CardTitle>
              <CardDescription>{t("authenticated.transactionCard.description")}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href="/transactions/new">
                  {t("authenticated.transactionCard.cta")}
                  <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="rounded-[2rem] bg-secondary/20">
            <CardHeader>
              <div className="grid size-12 place-content-center rounded-2xl bg-secondary text-secondary-foreground">
                <HugeiconsIcon icon={Shop} size={22} />
              </div>
              <CardTitle>{t("authenticated.shopCard.title")}</CardTitle>
              <CardDescription>
                {shops.length > 0
                  ? t("authenticated.shopCard.hasShops", { count: shops.length })
                  : t("authenticated.shopCard.noShops")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {shops.length > 0 ? (
                shops.map((shop) => (
                  <div
                    key={String(shop._id)}
                    className="rounded-2xl bg-background/80 p-4 ring-1 ring-border"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-content-center rounded-2xl bg-primary/10 text-primary">
                        <HugeiconsIcon icon={Store04Icon} size={18} />
                      </span>
                      <div>
                        <p className="font-semibold">{shop.name}</p>
                        <p className="text-xs text-muted-foreground">{shop.address}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-background/80 p-4 ring-1 ring-border">
                  <p className="font-semibold">{t("authenticated.shopCard.emptyTitle")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("authenticated.shopCard.emptyDescription")}
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="gap-3">
              <Button asChild className="flex-1">
                <Link href="/my-shops/new">{t("authenticated.shopCard.addCta")}</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/my-shops">{t("authenticated.shopCard.manageCta")}</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="mt-auto">
          <SignOutButton />
        </div>
      </div>
    </MobileContainer>
  );
}
