'use client';

import React from 'react';
import { ProductDetailItem, ProductIssueItem } from '@/data/mock-products';
import { 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertTriangle, 
  PlusCircle, 
  ShieldAlert
} from 'lucide-react';

interface ProductImagesTabProps {
  product: ProductDetailItem;
  onCreateTask: (issue: ProductIssueItem) => void;
}

export function ProductImagesTab({ product, onCreateTask }: ProductImagesTabProps) {
  const images = product.images;
  const totalCount = images.length;
  const altPresentCount = images.filter(i => i.status === 'optimized' && i.alt).length;
  const missingAltCount = images.filter(i => i.status === 'missing' || !i.alt).length;
  const optimizedRate = totalCount > 0 ? Math.round((altPresentCount / totalCount) * 100) : 0;
  const imageIssue = product.issues.find(i => i.category === 'images');

  return (
    <div className="space-y-6">
      {/* Image SEO KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Total Images</div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {totalCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Discovered on page</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">ALT Present</div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            {altPresentCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Compliant tags</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Missing ALT</div>
          <div className={`text-2xl font-bold tracking-tight ${
            missingAltCount > 0 ? 'text-rose-400' : 'text-emerald-400'
          }`}>
            {missingAltCount}
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Needs immediate fix</div>
        </div>

        <div className="p-4 bg-[#12161f] border border-[#1e2532] rounded-xl">
          <div className="text-[11px] text-[#8e9aa8] font-medium mb-1">Optimization Rate</div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {optimizedRate}%
          </div>
          <div className="text-[10px] text-[#6c798b] mt-0.5">Target: 100%</div>
        </div>
      </div>

      {/* Action Recommendation Banner if Missing ALT exists */}
      {missingAltCount > 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  HIGH SEVERITY ISSUE
                </span>
                <span className="text-xs text-white font-medium">
                  {missingAltCount} product images missing ALT text
                </span>
              </div>
              <p className="text-xs text-[#cbd5e1] leading-relaxed max-w-2xl">
                Add descriptive ALT text that accurately describes the product finish, configuration, and perspective without keyword stuffing. Missing ALT impairs image search relevance and screen-reader accessibility.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (imageIssue) {
                onCreateTask(imageIssue);
              } else {
                onCreateTask({
                  id: 'auto-img-task',
                  severity: 'high',
                  category: 'images',
                  title: `Add descriptive ALT text to ${missingAltCount} images on ${product.title}`,
                  impact: 'Image Search & Relevance',
                  recommendation: 'Generate and upload keyword-aligned ALT tags for all gallery photos.',
                  status: 'open'
                });
              }
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 rounded-lg transition whitespace-nowrap shadow-sm flex items-center gap-1.5"
          >

            <PlusCircle className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      )}

      {/* Images Table */}
      <div className="bg-[#12161f] border border-[#1e2532] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#1e2532] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Product Gallery Images</h3>
            <p className="text-[11px] text-[#8e9aa8]">
              Granular review of all image files, ALT attributes, format and file weights.
            </p>
          </div>
          <span className="text-xs text-[#8e9aa8]">
            {images.length} Images Audited
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1e2532] bg-[#161c27]/60 text-[#8e9aa8] uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-semibold w-16">Preview</th>
                <th className="py-3 px-4 font-semibold">File Name</th>
                <th className="py-3 px-4 font-semibold">ALT Text Content</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">File Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e2532]">
              {images.map((img) => (
                <tr key={img.id} className="hover:bg-[#161c27]/50 transition">
                  {/* Square thumbnail preview */}
                  <td className="py-3 px-4">
                    <div className="w-10 h-10 rounded-md bg-[#1c2433] border border-[#283548] flex items-center justify-center text-[#6c798b] overflow-hidden">
                      <ImageIcon className="w-5 h-5 opacity-70" />
                    </div>
                  </td>

                  {/* Filename */}
                  <td className="py-3 px-4 font-mono text-xs text-[#cbd5e1]">
                    <div className="font-semibold text-white truncate max-w-[200px]" title={img.file}>
                      {img.file}
                    </div>
                  </td>

                  {/* ALT text */}
                  <td className="py-3 px-4 max-w-md">
                    {img.alt ? (
                      <span className="text-xs text-white bg-[#1a202c] px-2 py-1 rounded inline-block border border-[#232c3d]">
                        &quot;{img.alt}&quot;
                      </span>
                    ) : (
                      <span className="text-rose-400 font-mono text-xs italic">
                        Missing &lt;alt&gt; attribute
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4 text-center">
                    {img.status === 'optimized' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Optimized
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Missing ALT
                      </span>
                    )}
                  </td>


                  {/* Size */}
                  <td className="py-3 px-4 text-right font-mono text-[#8e9aa8]">
                    {img.size}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
