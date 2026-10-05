import * as React from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import type { ProductInsight } from "@/data/mock-manager";
import { cn } from "@/lib/utils";

export interface ProductInsightBlockProps {
  product: ProductInsight;
  className?: string;
}

export const ProductInsightBlock: React.FC<ProductInsightBlockProps> = ({
  product,
  className,
}) => {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 shadow-2xs",
        className
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Package className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
              {product.productName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
              {product.seoHealth}
            </span>
            <span className="text-[11px] text-slate-400">/ 100 Health</span>
          </div>
        </div>

        {/* Small health bar */}
        <div className="mt-2 h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full",
              product.seoHealth >= 80 ? "bg-emerald-500" : product.seoHealth >= 65 ? "bg-amber-500" : "bg-red-500"
            )}
            style={{ width: `${product.seoHealth}%` }}
          />
        </div>

        <div className="mt-2.5 space-y-1">
          {product.highlightedIssues.map((issue, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="h-1 w-1 rounded-full bg-amber-500 shrink-0" />
              <span className="truncate">{issue}</span>
            </div>
          ))}
        </div>

        {product.currentGscPosition && (
          <div className="mt-2 text-[11px] font-mono text-slate-400">
            GSC Baseline: {product.currentGscPosition}
          </div>
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end">
        <Link
          href={product.actionHref || "/products"}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span>Open product</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
