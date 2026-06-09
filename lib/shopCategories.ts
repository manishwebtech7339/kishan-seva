import {
  CornIcon,
  Plant01Icon,
  Store04Icon,
  ToolsIcon,
  WaterPumpIcon,
} from "@hugeicons/core-free-icons";

import { type ShopCategory, shopCategoryValues } from "@/lib/types";

type ShopCategoryLabelFn = (category: ShopCategory) => string;

const shopCategoryMeta: Record<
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
  pesticides: {
    icon: Plant01Icon,
    badgeClassName: "bg-amber-100 text-amber-700",
  },
  tools: {
    icon: ToolsIcon,
    badgeClassName: "bg-accent text-accent-foreground",
  },
  irrigation: {
    icon: WaterPumpIcon,
    badgeClassName: "bg-sky-100 text-sky-700",
  },
  machinery: {
    icon: ToolsIcon,
    badgeClassName: "bg-slate-200 text-slate-700",
  },
  "animal-feed": {
    icon: CornIcon,
    badgeClassName: "bg-orange-100 text-orange-700",
  },
  "general-store": {
    icon: Store04Icon,
    badgeClassName: "bg-violet-100 text-violet-700",
  },
  grocery: {
    icon: Store04Icon,
    badgeClassName: "bg-teal-100 text-teal-700",
  },
  clothing: {
    icon: Store04Icon,
    badgeClassName: "bg-pink-100 text-pink-700",
  },
  medical: {
    icon: Store04Icon,
    badgeClassName: "bg-rose-100 text-rose-700",
  },
  electronics: {
    icon: ToolsIcon,
    badgeClassName: "bg-blue-100 text-blue-700",
  },
  other: {
    icon: Store04Icon,
    badgeClassName: "bg-muted text-foreground",
  },
};

export function isShopCategory(value: string): value is ShopCategory {
  return shopCategoryValues.includes(value as ShopCategory);
}

export function getShopCategoryMeta(category: ShopCategory) {
  return shopCategoryMeta[category];
}

export function getShopCategoryOptions(getLabel: ShopCategoryLabelFn) {
  return shopCategoryValues.map((category) => ({
    value: category,
    label: getLabel(category),
    ...getShopCategoryMeta(category),
  }));
}

export function getShopCategoryLabelMap(getLabel: ShopCategoryLabelFn) {
  return Object.fromEntries(
    shopCategoryValues.map((category) => [category, getLabel(category)]),
  ) as Record<ShopCategory, string>;
}
