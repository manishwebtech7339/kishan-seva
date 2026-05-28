"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { Download04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const installBannerDismissedStorageKey =
  "kisan-kalyan:pwa-install-banner-dismissed";

type InstallPromptOutcome =
  | "accepted"
  | "dismissed"
  | "instructions"
  | "unavailable";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
};

type PwaInstallContextValue = {
  canInstall: boolean;
  isIosInstallable: boolean;
  shouldShowBanner: boolean;
  beginInstall: () => Promise<InstallPromptOutcome>;
  dismissBanner: () => void;
};

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function isInstalled() {
  if (typeof window === "undefined") {
    return false;
  }

  const navigatorWithStandalone = window.navigator as Navigator & {
    standalone?: boolean;
  };

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigatorWithStandalone.standalone === true
  );
}

function isIosInstallable() {
  if (typeof window === "undefined") {
    return false;
  }

  const ua = window.navigator.userAgent;
  const isiOS = /iphone|ipad|ipod/i.test(ua);
  const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|chrome/i.test(ua);

  return isiOS && isSafari && !isInstalled();
}

function readBannerDismissedState() {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.localStorage.getItem(installBannerDismissedStorageKey) === "1"
  );
}

function usePwaInstall() {
  const context = useContext(PwaInstallContext);

  if (!context) {
    throw new Error("usePwaInstall must be used within PwaInstallProvider");
  }

  return context;
}

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [appInstalled, setAppInstalled] = useState(isInstalled);
  const [bannerDismissed, setBannerDismissed] = useState(
    readBannerDismissedState,
  );
  const [iosInstallable, setIosInstallable] = useState(isIosInstallable);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const legacyMediaQuery = mediaQuery as MediaQueryList & {
      addListener?: (listener: (event: MediaQueryListEvent) => void) => void;
      removeListener?: (listener: (event: MediaQueryListEvent) => void) => void;
    };

    const updateInstallState = () => {
      setAppInstalled(isInstalled());
      setIosInstallable(isIosInstallable());
    };

    const handleAppInstalled = () => {
      setInstallPromptEvent(null);
      setAppInstalled(true);
      setIosInstallable(false);
      setBannerDismissed(false);
      window.localStorage.removeItem(installBannerDismissedStorageKey);
    };

    updateInstallState();
    window.addEventListener("appinstalled", handleAppInstalled);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", updateInstallState);
    } else if (typeof legacyMediaQuery.addListener === "function") {
      legacyMediaQuery.addListener(updateInstallState);
    }

    return () => {
      window.removeEventListener("appinstalled", handleAppInstalled);

      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", updateInstallState);
      } else if (typeof legacyMediaQuery.removeListener === "function") {
        legacyMediaQuery.removeListener(updateInstallState);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPromptEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt as EventListener,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt as EventListener,
      );
    };
  }, []);

  async function beginInstall(): Promise<InstallPromptOutcome> {
    if (installPromptEvent) {
      const nextPrompt = installPromptEvent;

      setInstallPromptEvent(null);

      try {
        await nextPrompt.prompt();
        const choice = await nextPrompt.userChoice;

        return choice.outcome;
      } catch {
        return "dismissed";
      }
    }

    if (iosInstallable) {
      return "instructions";
    }

    return "unavailable";
  }

  function dismissBanner() {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(installBannerDismissedStorageKey, "1");
    }

    setBannerDismissed(true);
  }

  const canInstall = !appInstalled && (Boolean(installPromptEvent) || iosInstallable);
  const shouldShowBanner = canInstall && !bannerDismissed;

  return (
    <PwaInstallContext.Provider
      value={{
        canInstall,
        isIosInstallable: iosInstallable,
        shouldShowBanner,
        beginInstall,
        dismissBanner,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function InstallAppButton() {
  const t = useTranslations("AppShell.header");
  const installT = useTranslations("AppShell.installPrompt");
  const { canInstall, beginInstall } = usePwaInstall();

  if (!canInstall) {
    return null;
  }

  async function handleInstall() {
    const result = await beginInstall();

    if (result === "instructions") {
      toast(installT("iosToastTitle"), {
        description: installT("iosToastDescription"),
      });
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t("installApp")}
      title={t("installApp")}
      onClick={handleInstall}
    >
      <HugeiconsIcon icon={Download04Icon} size={18} />
    </Button>
  );
}

export function InstallAppBanner() {
  const t = useTranslations("AppShell.installPrompt");
  const { shouldShowBanner, isIosInstallable, beginInstall, dismissBanner } =
    usePwaInstall();

  if (!shouldShowBanner) {
    return null;
  }

  async function handleInstall() {
    const result = await beginInstall();

    if (result === "instructions") {
      toast(t("iosToastTitle"), {
        description: t("iosToastDescription"),
      });
    }
  }

  return (
    <div className="border-t border-border/60 bg-muted/30 px-3 pb-3 pt-2">
      <div className="rounded-3xl border border-border/60 bg-background/95 p-3 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <HugeiconsIcon icon={Download04Icon} size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{t("title")}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {isIosInstallable ? t("iosDescription") : t("description")}
            </p>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <Button type="button" size="sm" className="flex-1" onClick={handleInstall}>
            {isIosInstallable ? t("howToInstall") : t("install")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={dismissBanner}
          >
            {t("later")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function InstallAppFloatingBadge() {
  const t = useTranslations("AppShell.installPrompt");
  const { shouldShowBanner, isIosInstallable, beginInstall, dismissBanner } =
    usePwaInstall();

  if (!shouldShowBanner) {
    return null;
  }

  async function handleInstall() {
    const result = await beginInstall();

    if (result === "instructions") {
      toast(t("iosToastTitle"), {
        description: t("iosToastDescription"),
      });
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <div className="pointer-events-auto w-full max-w-sm animate-in slide-in-from-bottom-4 fade-in duration-300 rounded-3xl border border-border/60 bg-background/95 p-3 shadow-lg backdrop-blur">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <HugeiconsIcon icon={Download04Icon} size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{t("title")}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {isIosInstallable ? t("iosDescription") : t("description")}
            </p>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <Button type="button" size="sm" className="flex-1" onClick={handleInstall}>
            {isIosInstallable ? t("howToInstall") : t("install")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={dismissBanner}
          >
            {t("later")}
          </Button>
        </div>
      </div>
    </div>
  );
}



type LandingInstallPrimaryButtonProps = {
  className?: string;
};

export function LandingInstallPrimaryButton({
  className,
}: LandingInstallPrimaryButtonProps) {
  const t = useTranslations("AppShell.installPrompt");
  const { canInstall, shouldShowBanner, isIosInstallable, beginInstall } =
    usePwaInstall();
  const [isInstalling, setIsInstalling] = useState(false);
  const [didInstall, setDidInstall] = useState(false);
  const [didDismiss, setDidDismiss] = useState(false);

  const isDisabled = isInstalling || didInstall;

  async function handleInstallClick() {
    if (isDisabled) {
      return;
    }

    setIsInstalling(true);

    try {
      const result = await beginInstall();

      if (result === "accepted") {
        setDidInstall(true);
        return;
      }

      if (result === "instructions") {
        toast(t("iosToastTitle"), {
          description: t("iosToastDescription"),
        });
        return;
      }

      if (result === "dismissed") {
        setDidDismiss(true);
        return;
      }

      toast(t("unavailableTitle"), {
        description: t("unavailableDescription"),
      });
    } finally {
      setIsInstalling(false);
    }
  }

  const buttonText = didInstall
    ? t("installed")
    : didDismiss
      ? t("dismissed")
      : isInstalling
        ? t("installing")
        : isIosInstallable
          ? t("howToInstall")
          : t("install");

  const helperText = canInstall
    ? t("primaryCtaReady")
    : t("primaryCtaUnavailable");

  return (
    <div className={className}>
      <Button
        type="button"
        className="h-12 w-full px-6 text-sm font-semibold"
        onClick={handleInstallClick}
        disabled={isDisabled}
      >
        <HugeiconsIcon icon={Download04Icon} size={18} />
        {buttonText}
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        {shouldShowBanner ? t("primaryCtaBannerHint") : helperText}
      </p>
    </div>
  );
}
