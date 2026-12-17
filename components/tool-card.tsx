import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Tool } from "@/lib/tools-data";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <Link
      href={`/${tool.slug}`}
      className="group relative flex flex-col rounded-xl border border-border/50 bg-card p-6 transition-all duration-300 hover:border-brand/30 hover:shadow-lg hover:-translate-y-1"
    >
      {/* Icon */}
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 transition-colors group-hover:bg-brand/20">
        <tool.icon className="h-6 w-6 text-brand dark:text-brand" />
      </div>

      {/* Content */}
      <h3 className="mb-2 font-semibold tracking-tight group-hover:text-brand dark:group-hover:text-brand transition-colors">
        {tool.name}
      </h3>
      <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground">
        {tool.shortDescription}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <Badge variant="secondary" className="text-xs">
          {tool.category}
        </Badge>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand" />
      </div>
    </Link>
  );
}
