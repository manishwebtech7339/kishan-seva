import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Shop, Store04Icon } from "@hugeicons/core-free-icons";

import MobileContainer from "@/components/shared/MobileContainer";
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
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";

export default async function MyShopsPage() {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (!session?.user) {
    redirect("/auth/start");
  }

  const t = await getTranslations("ShopManager");
  const categoryT = await getTranslations("AuthProfile.shop.categories");
  await dbConnect();

  const shops = await ShopModel.find({
    ownerId: session.user.id,
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();

  return (
    <MobileContainer>
      <div className="flex min-h-svh flex-col gap-6">
        <div className="space-y-3">
          <Badge>{t("badge")}</Badge>
          <h1>{t("title")}</h1>
          <p className="text-muted-foreground">{t("intro")}</p>
        </div>

        <Button asChild className="h-14 w-full font-black">
          <Link href="/my-shops/new">
            {t("addShop")}
            <HugeiconsIcon icon={ArrowRight01Icon} className="ml-2" />
          </Link>
        </Button>

        {shops.length === 0 ? (
          <Empty className="rounded-4xl border border-dashed border-border bg-muted/30">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={Shop} />
              </EmptyMedia>
              <EmptyTitle>{t("empty.title")}</EmptyTitle>
              <EmptyDescription>{t("empty.description")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild className="w-full">
                <Link href="/my-shops/new">{t("empty.cta")}</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="space-y-4">
            {shops.map((shop) => (
              <Card key={String(shop._id)} className="rounded-[2rem]">
                <CardHeader>
                  <div className="grid size-11 place-content-center rounded-2xl bg-primary/10 text-primary">
                    <HugeiconsIcon icon={Store04Icon} size={20} />
                  </div>
                  <CardTitle>{shop.name}</CardTitle>
                  <CardDescription>{shop.address}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {shop.categories?.map((category) => (
                    <Badge key={category} variant="secondary" className="capitalize">
                      {categoryT(category)}
                    </Badge>
                  ))}
                </CardContent>
                <CardFooter>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/my-shops/${String(shop._id)}`}>
                      {t("editShop")}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MobileContainer>
  );
}
