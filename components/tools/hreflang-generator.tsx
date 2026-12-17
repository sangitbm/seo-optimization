"use client";

import { useState } from "react";
import { Plus, Trash2, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToolLayout } from "@/components/tool-layout";
import { toolContent } from "@/lib/tool-content";
import { CodePreview } from "@/components/code-preview";
import { CopyButton } from "@/components/copy-button";
import { DownloadButton } from "@/components/download-button";
import { ResetButton } from "@/components/reset-button";

import { getToolBySlug } from "@/lib/tools-data";
import { toast } from "sonner";
import { escapeHtml, isAbsoluteHttpUrl, normalizeHreflang } from "@/lib/text-tools";

const tool = getToolBySlug("hreflang-generator")!;

interface HreflangEntry { lang: string; url: string; }

const seoTips = [
  "Always include an x-default hreflang for users whose language isn't explicitly targeted.",
  "Use ISO 639-1 language codes (e.g., en, fr, de) and optionally ISO 3166-1 region codes (e.g., en-US, en-GB).",
  "Hreflang annotations should be reciprocal — each page must reference all other versions.",
  "Place hreflang tags in the <head> section or HTTP headers.",
];

const faqs = [
  { question: "What are hreflang tags?", answer: "Hreflang tags tell search engines which language and regional version of a page to show to users in different countries or languages." },
  { question: "When should I use hreflang?", answer: "Use hreflang when you have the same content in multiple languages or regional variations (e.g., English for US vs UK)." },
];

export function HreflangGeneratorTool() {
  const dict: any = {};
  const [entries, setEntries] = useState<HreflangEntry[]>([
    { lang: "en", url: "" },
    { lang: "x-default", url: "" },
  ]);
  const [output, setOutput] = useState("");


  const ui = dict?.ui || {};
  const t = dict?.tools_deep?.hreflang_generator || {};
  const toolFaqs = t.faqs || faqs;
  const toolSeoTips = t.seoTips || seoTips;

  const add = () => { setEntries([...entries, { lang: "", url: "" }]); setOutput(""); };
  const remove = (i: number) => { setEntries(entries.filter((_, idx) => idx !== i)); setOutput(""); };
  const update = (i: number, key: keyof HreflangEntry, value: string) => {
    setEntries(entries.map((e, idx) => idx === i ? { ...e, [key]: value } : e));
    setOutput("");
  };

  return (
    <ToolLayout tool={tool} content={toolContent["hreflang-generator"]} seoTips={toolSeoTips} faqs={toolFaqs}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{t.urlsTitle || "Language Versions"}</CardTitle>
          <Button onClick={add} size="sm" className="gap-1"><Plus className="h-4 w-4" /> {t.addUrl || "Add"}</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {entries.map((entry, i) => (
            <div key={i} className="flex items-end gap-2">
              <div className="w-32 space-y-1">
                <Label>{t.languageLabel || "Language"}</Label>
                <Input aria-label={t.languageLabel || "Language"} placeholder="en-US" value={entry.lang} onChange={(e) => update(i, "lang", e.target.value)} />
              </div>
              <div className="flex-1 space-y-1">
                <Label>{t.urlLabel || "URL"}</Label>
                <Input aria-label={t.urlLabel || "URL"} placeholder="https://example.com/en/" value={entry.url} onChange={(e) => update(i, "url", e.target.value)} />
              </div>
              {entries.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => remove(i)} className="text-destructive h-10 w-10">
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button
            onClick={() => {
              if (!entries.some((e) => e.url.trim())) {
                toast.error(t.errorEmpty || "Please enter at least one URL");
                return;
              }
                const filled = entries.filter((e) => e.lang.trim() || e.url.trim());
                // Language codes must be valid (en, en-US, zh-Hant-TW, x-default);
                // Google ignores tags with codes like "en_US" or "english".
                const badLang = filled.find((e) => !normalizeHreflang(e.lang));
                if (badLang) {
                  toast.error(`"${badLang.lang || "(empty)"}" isn't a valid language code. Use codes like en, en-US, ne-NP or x-default.`);
                  return;
                }
                const badUrl = filled.find((e) => !isAbsoluteHttpUrl(e.url));
                if (badUrl) {
                  toast.error(`Use full URLs starting with https:// (check the ${normalizeHreflang(badUrl.lang)} row).`);
                  return;
                }
                const codes = filled.map((e) => normalizeHreflang(e.lang)!);
                const dup = codes.find((c, i) => codes.indexOf(c) !== i);
                if (dup) {
                  toast.error(`"${dup}" is listed twice. Each language code should appear once.`);
                  return;
                }
                // Show the corrected codes in the form too (e.g. en_us → en-US)
                setEntries(entries.map((e) => (e.lang.trim() ? { ...e, lang: normalizeHreflang(e.lang) ?? e.lang } : e)));
                const out = filled
                  .map((e) => `<link rel="alternate" hreflang="${normalizeHreflang(e.lang)}" href="${escapeHtml(new URL(e.url.trim()).href)}">`)
                  .join("\n");
                setOutput(out);
                toast.success(t.generatedCode || "Hreflang Tags generated!");
            }}
            size="lg"
            className="w-full gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md hover:opacity-95 mt-4"
          >
            <Globe className="h-5 w-5" /> {t.generateBtn || "Generate Hreflang Tags"}
          </Button>
        </CardContent>
      </Card>

      {output && (
        <div className="mt-6 space-y-4">
          <CodePreview code={output} language="html" label={t.generatedCode || "Hreflang Tags"} />
          <div className="flex flex-wrap gap-2">
            <CopyButton text={output} label={ui.copy || "Copy HTML"} />
            <DownloadButton content={output} filename="hreflang-tags.html" mimeType="text/html" label={ui.download || "Download HTML"} />
            <ResetButton onReset={() => { setEntries([{ lang: "en", url: "" }, { lang: "x-default", url: "" }]); setOutput(""); }} />
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
