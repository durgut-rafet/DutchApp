"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useCallback } from "react";

interface WordFilterProps {
  categories: { slug: string; nameEn: string }[];
}

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export function WordFilter({ categories }: WordFilterProps) {
  const t = useTranslations("words");
  const router = useRouter();
  const params = useSearchParams();

  const updateParam = useCallback((key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "all") {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.delete("page");
    router.push(`/words?${next.toString()}`);
  }, [params, router]);

  return (
    <div className="flex flex-wrap gap-3">
      <Input
        placeholder={t("searchPlaceholder")}
        defaultValue={params.get("q") ?? ""}
        onChange={(e) => updateParam("q", e.target.value)}
        className="max-w-xs"
      />
      <Select
        defaultValue={params.get("category") ?? undefined}
        onValueChange={(v) => updateParam("category", v ?? "all")}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder={t("allCategories")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("allCategories")}</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.slug} value={cat.slug}>
              {cat.nameEn}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        defaultValue={params.get("level") ?? undefined}
        onValueChange={(v) => updateParam("level", v ?? "all")}
      >
        <SelectTrigger className="w-36">
          <SelectValue placeholder={t("allLevels")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("allLevels")}</SelectItem>
          {LEVELS.map((level) => (
            <SelectItem key={level} value={level}>
              {level}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
