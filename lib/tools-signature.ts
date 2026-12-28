interface Editable {
  slug: string;
  hidden: boolean;
  name: string;
  shortDescription: string;
  description: string;
  keywords: string[];
  popular: boolean;
}

/** Same text for two lists when the tools look the same on the site. */
export function toolsSignature(tools: Editable[]): string {
  return JSON.stringify(
    tools.map((t) => [
      t.slug,
      t.hidden,
      t.popular,
      t.name.trim(),
      t.shortDescription.trim(),
      t.description.trim(),
      t.keywords.map((k) => k.trim()).filter(Boolean),
    ])
  );
}
