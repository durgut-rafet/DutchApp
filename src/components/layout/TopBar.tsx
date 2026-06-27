"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./MobileNav";
import { Languages } from "lucide-react";
import { setLocaleAction } from "@/actions/locale";

interface TopBarProps {
  userName?: string | null;
  locale: string;
}

export function TopBar({ userName, locale }: TopBarProps) {
  const t = useTranslations("nav");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function toggleLocale() {
    const next = locale === "en" ? "nl" : "en";
    startTransition(async () => {
      await setLocaleAction(next as "en" | "nl");
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
        <MobileNav />
        <div className="flex-1" />
        <span className="hidden sm:block text-sm text-muted-foreground">
          {userName && `${t("dashboard")} — ${userName}`}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLocale}
          disabled={isPending}
          className="gap-2"
        >
          <Languages className="h-4 w-4" />
          {locale === "en" ? "NL" : "EN"}
        </Button>
      </div>
    </header>
  );
}
