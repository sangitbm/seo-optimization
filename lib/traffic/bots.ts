/** Names the crawlers worth telling apart. First match wins, so specific names come first. */

export type BotGroup = "Search" | "AI" | "Ads" | "SEO tools" | "Social" | "Other";

const BOTS: [pattern: RegExp, name: string, group: BotGroup][] = [
  [/mediapartners-google|adsbot-google/i, "Google Ads / AdSense", "Ads"],
  [/google-inspectiontool/i, "Google Search Console test", "Search"],
  [/googleother|google-extended/i, "Google (other)", "Other"],
  [/googlebot/i, "Googlebot", "Search"],
  [/bingbot|bingpreview|msnbot/i, "Bingbot", "Search"],
  [/duckduckbot/i, "DuckDuckBot", "Search"],
  [/yandex/i, "YandexBot", "Search"],
  [/baiduspider/i, "Baiduspider", "Search"],
  [/applebot/i, "Applebot", "Search"],
  [/slurp/i, "Yahoo", "Search"],
  [/gptbot|oai-searchbot|chatgpt-user/i, "ChatGPT / OpenAI", "AI"],
  [/claudebot|claude-user|claude-searchbot|anthropic/i, "Claude / Anthropic", "AI"],
  [/perplexity/i, "Perplexity", "AI"],
  [/bytespider/i, "Bytespider", "AI"],
  [/ccbot/i, "Common Crawl", "AI"],
  [/amazonbot/i, "Amazonbot", "AI"],
  [/meta-externalagent/i, "Meta AI", "AI"],
  [/ahrefs/i, "Ahrefs", "SEO tools"],
  [/semrush/i, "Semrush", "SEO tools"],
  [/mj12bot/i, "Majestic", "SEO tools"],
  [/dotbot|rogerbot/i, "Moz", "SEO tools"],
  [/facebookexternalhit|facebot/i, "Facebook link preview", "Social"],
  [/twitterbot/i, "X link preview", "Social"],
  [/linkedinbot/i, "LinkedIn link preview", "Social"],
  [/slackbot|telegrambot|discordbot|whatsapp/i, "Chat app link preview", "Social"],
  [/bot\b|bot\/|crawl|spider/i, "Other bots", "Other"],
];

export function identifyBot(userAgent: string): string | null {
  return BOTS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? null;
}

export function botGroup(name: string): BotGroup {
  return BOTS.find(([, n]) => n === name)?.[2] ?? "Other";
}
