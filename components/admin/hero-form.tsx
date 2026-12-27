"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Plus, Save, Trash2, Upload } from "lucide-react";
import { saveHero, uploadHeroImage } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MAX_HERO_SLIDES, type HeroConfig } from "@/lib/hero";
import { cn } from "@/lib/utils";

/** Twice the size shown on the homepage, so it stays sharp on good screens. */
const MAX_WIDTH = 1300;
const MAX_HEIGHT = 1400;
const MAX_BYTES = 850_000;

interface Picture {
  /** Address on the site; empty until a new file is saved. */
  path: string;
  /** Chosen but not saved yet. */
  file?: Blob;
  preview: string;
}

interface Slide {
  id: string;
  image: Picture;
  darkImage: Picture;
  alt: string;
}

const EMPTY: Picture = { path: "", preview: "" };
const picture = (path: string): Picture => ({ path, preview: path });
const toSlides = (hero: HeroConfig): Slide[] =>
  hero.slides.map((s, i) => ({
    id: `${i}-${s.image}`,
    image: picture(s.image),
    darkImage: picture(s.darkImage),
    alt: s.alt,
  }));

/** Shrinks a picture in the browser, so any photo is small enough to upload. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let scale = Math.min(1, MAX_WIDTH / img.naturalWidth, MAX_HEIGHT / img.naturalHeight);
    for (let attempt = 0; attempt < 8; attempt++, scale *= 0.85) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      // Browsers that can't make WebP return a PNG, which works too
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.88));
      if (blob && blob.size <= MAX_BYTES) return blob;
    }
    throw new Error("too large");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function PicturePicker({
  label,
  hint,
  dark,
  value,
  onChange,
  onRemove,
}: {
  label: string;
  hint: string;
  dark?: boolean;
  value: Picture;
  onChange: (p: Picture) => void;
  onRemove?: () => void;
}) {
  const [failed, setFailed] = useState("");

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      const blob = await shrink(file);
      onChange({ path: "", file: blob, preview: URL.createObjectURL(blob) });
    } catch {
      toast.error("That file couldn't be read as a picture. Use a JPG, PNG or WebP.");
    }
  }

  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div
        className={cn(
          "mt-2 grid aspect-[13/14] w-full place-items-center overflow-hidden rounded-lg border p-2 text-center text-xs",
          dark ? "bg-[#14100c] text-[#a59d94]" : "bg-[#fbf9f5] text-[#6b625a]"
        )}
      >
        {!value.preview ? (
          hint
        ) : failed === value.preview ? (
          "Saved. The preview appears here once the site has updated, in about a minute."
        ) : (
          <img
            src={value.preview}
            alt=""
            className="h-full w-full object-contain"
            onError={() => setFailed(value.preview)}
          />
        )}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-sm font-medium hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <Upload className="h-3.5 w-3.5" aria-hidden />
          {value.preview ? "Replace" : "Upload"}
          <input
            type="file"
            accept="image/*"
            aria-label={`${value.preview ? "Replace" : "Upload"}: ${label}`}
            className="sr-only"
            onChange={(e) => {
              void choose(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {onRemove && value.preview && (
          <button type="button" onClick={onRemove} className="text-xs text-muted-foreground hover:text-foreground">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export function HeroForm({ initial, version: initialVersion }: { initial: HeroConfig; version?: string }) {
  const router = useRouter();
  const [slides, setSlides] = useState(() => toSlides(initial));
  const [autoplay, setAutoplay] = useState(initial.autoplay);
  const [seconds, setSeconds] = useState(String(initial.seconds));
  const [version, setVersion] = useState(initialVersion);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();

  function edit(update: (slides: Slide[]) => Slide[]) {
    setSlides(update);
    setDirty(true);
  }
  const patch = (id: string, change: Partial<Slide>) =>
    edit((all) => all.map((s) => (s.id === id ? { ...s, ...change } : s)));
  const move = (from: number, to: number) =>
    edit((all) => {
      const next = [...all];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  function save() {
    // Check before uploading, so nothing is saved for a form with a mistake
    const time = Number(seconds);
    if (!Number.isInteger(time) || time < 2 || time > 30) {
      toast.error("Time per picture must be between 2 and 30 seconds.");
      return;
    }
    for (const [i, s] of slides.entries()) {
      if (!s.image.preview) return void toast.error(`Upload picture ${i + 1}, or remove it.`);
      if (!s.alt.trim()) return void toast.error(`Describe picture ${i + 1}.`);
    }

    startTransition(async () => {
      try {
        const done = slides.map((s) => ({ ...s }));
        for (const s of done) {
          for (const key of ["image", "darkImage"] as const) {
            const file = s[key].file;
            if (!file) continue;
            const form = new FormData();
            form.set("file", file, "picture");
            const uploaded = await uploadHeroImage(form);
            if (!uploaded.ok || !uploaded.path) {
              toast.error(uploaded.error);
              return;
            }
            // Keep the local preview until the site has updated
            s[key] = { path: uploaded.path, preview: s[key].preview };
            setSlides(done.map((d) => ({ ...d })));
          }
        }
        const result = await saveHero(
          {
            autoplay,
            seconds: time,
            slides: done.map((s) => ({ image: s.image.path, darkImage: s.darkImage.path, alt: s.alt })),
          },
          version
        );
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(result.notice);
        setVersion(result.version);
        setDirty(false);
        router.refresh();
      } catch {
        toast.error("Couldn't save. Check your connection and try again.");
      }
    });
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <section className="flex flex-wrap items-center gap-x-10 gap-y-4 rounded-xl border bg-background p-5">
        <div className="flex items-center gap-3">
          <Switch
            checked={autoplay}
            onCheckedChange={(on) => {
              setAutoplay(on);
              setDirty(true);
            }}
            aria-label="Slide by itself"
          />
          <span className="text-sm font-medium">Slide by itself</span>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="seconds">Seconds per picture</Label>
          <Input
            id="seconds"
            type="number"
            min={2}
            max={30}
            value={seconds}
            disabled={!autoplay}
            onChange={(e) => {
              setSeconds(e.target.value);
              setDirty(true);
            }}
            className="w-20"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Best size: 1300 × 1400 pixels, with a transparent background. Larger pictures are shrunk for you.
        </p>
      </section>

      {slides.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No pictures. The homepage shows only the headline.
        </p>
      )}

      {slides.map((s, i) => (
        <section key={s.id} aria-label={`Picture ${i + 1}`} className="rounded-xl border bg-background p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Picture {i + 1}</h2>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon" aria-label={`Move picture ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Move picture ${i + 1} down`} disabled={i === slides.length - 1} onClick={() => move(i, i + 1)}>
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remove picture ${i + 1}`} onClick={() => edit((all) => all.filter((x) => x.id !== s.id))}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[200px_200px_1fr]">
            <PicturePicker label="Picture" hint="No picture yet" value={s.image} onChange={(p) => patch(s.id, { image: p })} />
            <PicturePicker
              label="Dark mode version (optional)"
              hint="Same picture in both modes"
              dark
              value={s.darkImage}
              onChange={(p) => patch(s.id, { darkImage: p })}
              onRemove={() => patch(s.id, { darkImage: EMPTY })}
            />
            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <Label htmlFor={`alt-${s.id}`}>Description (alt text)</Label>
              <Input
                id={`alt-${s.id}`}
                value={s.alt}
                maxLength={200}
                placeholder="What the picture shows"
                onChange={(e) => patch(s.id, { alt: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">Read by Google and by screen readers.</p>
            </div>
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={slides.length >= MAX_HERO_SLIDES}
          onClick={() => edit((all) => [...all, { id: crypto.randomUUID(), image: EMPTY, darkImage: EMPTY, alt: "" }])}
        >
          <Plus className="h-4 w-4" />
          Add picture
        </Button>
        <Button type="submit" disabled={pending || !dirty}>
          <Save className="h-4 w-4" />
          {pending ? "Saving…" : "Save changes"}
        </Button>
        {slides.length >= MAX_HERO_SLIDES && (
          <span className="text-xs text-muted-foreground">Up to {MAX_HERO_SLIDES} pictures.</span>
        )}
      </div>
    </form>
  );
}
