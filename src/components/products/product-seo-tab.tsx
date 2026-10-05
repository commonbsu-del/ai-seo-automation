'use client';

import React from 'react';
import { ProductDetailItem, ProductSeoFieldStatus } from '@/data/mock-products';
import { 
  FileText, 
  CheckCircle2, 
  Copy, 
  Check, 
  Code2, 
  Globe2, 
  Layers
} from 'lucide-react';

interface ProductSeoTabProps {
  product: ProductDetailItem;
}

export function ProductSeoTab({ product }: ProductSeoTabProps) {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);
  const seo = product.seoFields;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(id);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const getStatusBadge = (status: ProductSeoFieldStatus) => {
    switch (status) {
      case 'good':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'needs_improvement':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'missing':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'too_long':
      case 'too_short':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'duplicate':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-[#1e2330] text-[#8e9aa8] border-[#2b3544]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Core Metadata Status */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Metadata & On-Page SEO Audit</h3>
              <p className="text-[11px] text-[#8e9aa8]">
                Evaluated against Google E-E-A-T and technical indexability guidelines.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
            Metadata Score: {product.breakdown.metadata}/100
          </span>
        </div>

        {/* Grid of Main Fields */}
        <div className="space-y-4">
          {/* SEO Title */}
          <div className="p-4 bg-[#161c27] border border-[#1f2838] rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">SEO Title (Title Tag)</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${getStatusBadge(seo.seoTitle.status)}`}>
                  {seo.seoTitle.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#8e9aa8]">
                  Length: <span className={seo.seoTitle.length > 60 ? 'text-amber-400 font-bold' : 'text-white font-semibold'}>{seo.seoTitle.length}</span> / 60 chars
                </span>
                <button
                  onClick={() => handleCopy(seo.seoTitle.value, 'title')}
                  className="text-[#6c798b] hover:text-white transition flex items-center gap-1"
                  title="Copy Title"
                >
                  {copiedField === 'title' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="text-sm text-sky-300 font-medium font-sans">
              {seo.seoTitle.value || <span className="italic text-rose-400">Missing SEO Title</span>}
            </div>
          </div>

          {/* Meta Description */}
          <div className="p-4 bg-[#161c27] border border-[#1f2838] rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Meta Description</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border capitalize ${getStatusBadge(seo.metaDescription.status)}`}>
                  {seo.metaDescription.status.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#8e9aa8]">
                  Length: <span className={seo.metaDescription.length > 160 ? 'text-amber-400 font-bold' : 'text-white font-semibold'}>{seo.metaDescription.length}</span> / 160 chars
                </span>
                <button
                  onClick={() => handleCopy(seo.metaDescription.value, 'desc')}
                  className="text-[#6c798b] hover:text-white transition flex items-center gap-1"
                  title="Copy Meta Description"
                >
                  {copiedField === 'desc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <p className="text-xs text-[#cbd5e1] leading-relaxed">
              {seo.metaDescription.value || <span className="italic text-rose-400">Missing Meta Description</span>}
            </p>
          </div>

          {/* Two-Column Grid: H1 & Canonical */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* H1 Heading */}
            <div className="p-3.5 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">H1 Heading</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border capitalize ${getStatusBadge(seo.h1.status)}`}>
                  {seo.h1.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-xs font-medium text-white truncate" title={seo.h1.value}>
                {seo.h1.value}
              </div>
            </div>

            {/* Canonical URL */}
            <div className="p-3.5 bg-[#161c27] border border-[#1f2838] rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Canonical Tag</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border capitalize ${getStatusBadge(seo.canonicalUrl.status)}`}>
                  {seo.canonicalUrl.status.replace('_', ' ')}
                </span>
              </div>
              <div className="text-xs font-mono text-[#cbd5e1] truncate" title={seo.canonicalUrl.value}>
                {seo.canonicalUrl.value || 'None'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Indexability */}
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-xs text-[#8e9aa8] mb-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-sky-400" />
              Indexability
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-sm font-bold text-white">{seo.indexability.isIndexable ? 'Indexable' : 'Noindex'}</div>
          <div className="text-[11px] text-[#6c798b] mt-1">Robots: index, follow</div>
        </div>

        {/* Structured Data (Schema) */}
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-xs text-[#8e9aa8] mb-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-amber-400" />
              Structured Data
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border capitalize ${getStatusBadge(seo.structuredData.status)}`}>
              {seo.structuredData.status.replace('_', ' ')}
            </span>
          </div>
          <div className="text-sm font-bold text-white">{seo.structuredData.schemaType}</div>
          <div className="text-[11px] text-[#6c798b] mt-1">JSON-LD Schema format</div>
        </div>

        {/* Word Count */}
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-xs text-[#8e9aa8] mb-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Content Depth
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border capitalize ${getStatusBadge(seo.wordCount.status)}`}>
              {seo.wordCount.status.replace('_', ' ')}
            </span>
          </div>
          <div className="text-sm font-bold text-white">{seo.wordCount.value} words</div>
          <div className="text-[11px] text-[#6c798b] mt-1">Recommended: 300+ words</div>
        </div>

        {/* Primary Keyword Usage */}
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-xs text-[#8e9aa8] mb-2">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-purple-400" />
              Keyword Density
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
              Good
            </span>
          </div>
          <div className="text-sm font-bold text-white">{seo.primaryKeywordUsage.density}</div>
          <div className="text-[11px] text-[#6c798b] mt-1">
            {seo.primaryKeywordUsage.inTitle ? 'Title ✓ ' : 'Title ✗ '}
            {seo.primaryKeywordUsage.inH1 ? 'H1 ✓ ' : 'H1 ✗ '}
            {seo.primaryKeywordUsage.inContent ? 'Body ✓' : 'Body ✗'}
          </div>
        </div>
      </div>
    </div>
  );
}

