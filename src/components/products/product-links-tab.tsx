'use client';

import React from 'react';
import { ProductDetailItem, ProductIssueItem } from '@/data/mock-products';
import { 
  Link2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Layers, 
  AlertTriangle,
  PlusCircle,
  Info
} from 'lucide-react';

interface ProductLinksTabProps {
  product: ProductDetailItem;
  onCreateTask: (issue: ProductIssueItem) => void;
}

export function ProductLinksTab({ product, onCreateTask }: ProductLinksTabProps) {
  const links = product.internalLinks;
  const inboundCount = links.filter(l => l.type === 'inbound').length;
  const outboundCount = links.filter(l => l.type === 'outbound').length;
  const descriptionLinksCount = links.filter(l => l.type === 'description').length;
  const relatedCount = links.filter(l => l.type === 'related').length;
  const linkIssue = product.issues.find(i => i.category === 'internal_links');

  return (
    <div className="space-y-6">
      {/* 4-Metric Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1">
            <span>Inbound Internal Links</span>
            <ArrowDownLeft className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className={`text-2xl font-bold tracking-tight ${
            inboundCount === 0 ? 'text-amber-400' : 'text-white'
          }`}>
            {inboundCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Links pointing to this product</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1">
            <span>Outbound Internal Links</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {outboundCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Links pointing out from page</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1">
            <span>Description Links</span>
            <Link2 className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className={`text-2xl font-bold tracking-tight ${
            descriptionLinksCount === 0 ? 'text-amber-400' : 'text-white'
          }`}>
            {descriptionLinksCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Contextual editorial links</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="flex items-center justify-between text-[#8e9aa8] text-xs font-medium mb-1">
            <span>Related Product Links</span>
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {relatedCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Automated cross-sells</div>
        </div>
      </div>

      {/* Warning & Recommendations if Low/Zero Links */}
      {inboundCount === 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  ORPHAN RISK / WEAK INTERNAL LINKING
                </span>
                <span className="text-xs text-white font-medium">
                  No inbound contextual internal links detected
                </span>
              </div>
              <p className="text-xs text-[#cbd5e1] leading-relaxed max-w-2xl">
                This product page receives zero contextual links from relevant category hubs, collection guides, or top-performing blog articles. Add 2–3 contextual anchor links to distribute PageRank and assist Google discovery.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (linkIssue) {
                onCreateTask(linkIssue);
              } else {
                onCreateTask({
                  id: 'auto-link-task',
                  severity: 'medium',
                  category: 'internal_links',
                  title: `Add internal inbound links for ${product.title}`,
                  impact: 'PageRank Distribution & Indexability',
                  recommendation: 'Link to this product from the relevant category hub and living room blog guides.',
                  status: 'open'
                });
              }
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 rounded-lg transition whitespace-nowrap shadow-sm flex items-center gap-1.5"
          >

            <PlusCircle className="w-4 h-4" />
            <span>Create Link Task</span>
          </button>
        </div>
      )}

      {/* Internal Links Table */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1e2532] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Internal Link Connections</h3>
            <p className="text-[11px] text-[#8e9aa8]">
              Verified internal references between this product and the rest of the domain.
            </p>
          </div>
          <span className="text-xs text-[#8e9aa8]">
            {links.length} Registered Links
          </span>
        </div>

        {links.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#1e2532] bg-[#161c27]/60 text-[#8e9aa8] uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 font-semibold">Source Page</th>
                  <th className="py-3 px-4 font-semibold">Anchor Text</th>
                  <th className="py-3 px-4 font-semibold">Target URL</th>
                  <th className="py-3 px-4 font-semibold text-center">Link Type</th>
                  <th className="py-3 px-4 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e2532]">
                {links.map((link) => (
                  <tr key={link.id} className="hover:bg-[#161c27]/50 transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white truncate max-w-[200px]" title={link.sourcePage}>
                        {link.sourcePage}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                        &quot;{link.anchorText}&quot;
                      </span>
                    </td>

                    <td className="py-3 px-4 font-mono text-xs text-[#cbd5e1] truncate max-w-[220px]" title={link.target}>
                      {link.target}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-[#8e9aa8] bg-[#1a202c] px-2 py-0.5 rounded border border-[#263246] capitalize">
                        {link.type}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 capitalize">
                        {link.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <Info className="w-8 h-8 text-[#6c798b] mx-auto mb-2 opacity-60" />
            <h4 className="text-xs font-semibold text-white mb-1">No Internal Links Detected</h4>
            <p className="text-[11px] text-[#8e9aa8] max-w-md mx-auto">
              Add contextual internal links from your collection and category pages to strengthen this product&apos;s topical authority.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
