'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  Sparkles,
  RefreshCw,
  MoreHorizontal,
  ListTodo,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { getHealthDescriptor, type ProductDetailItem } from '@/data/mock-products';

export interface ProductDetailHeaderProps {
  product: ProductDetailItem;
  onRefreshAudit: () => void;
  isAuditing?: boolean;
}

export function ProductDetailHeader({
  product,
  onRefreshAudit,
  isAuditing = false,
}: ProductDetailHeaderProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const desc = getHealthDescriptor(product.seoHealth);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAskManager = () => {
    const prompt = encodeURIComponent(
      `Analyze Product SEO for ${product.title}. Review on-page gaps, keyword opportunities, and technical fixes.`
    );
    router.push(`/manager?q=${prompt}`);
  };

  const handleCreateTask = () => {
    showToast({
      title: 'Task Created',
      description: `Task queued to optimize ${product.title}.`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800">
      {/* Back button */}
      <div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Products</span>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {product.category}
            </span>

            <Badge variant={desc.badgeVariant} className="text-[11px]">
              {desc.label}
            </Badge>

            <span className="text-slate-400 text-xs">•</span>

            <a
              href={product.liveUrl || product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 hover:text-blue-500 transition-colors"
            >
              <span>{product.url}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {product.title}
          </h1>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefreshAudit}
            disabled={isAuditing}
            className="gap-1.5 text-xs cursor-pointer"
          >
            {isAuditing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Running product SEO audit…</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Refresh SEO Audit</span>
              </>
            )}
          </Button>

          <Button
            size="sm"
            onClick={handleAskManager}
            className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask SEO Manager
          </Button>

          {/* More menu */}
          <div className="relative inline-block" ref={menuRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="h-8 w-8 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in-80 text-left">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleCreateTask();
                  }}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ListTodo className="h-3.5 w-3.5 text-slate-400" />
                  <span>Create Task</span>
                </button>

                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                <a
                  href={product.liveUrl || product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  <span>View Live Product</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
