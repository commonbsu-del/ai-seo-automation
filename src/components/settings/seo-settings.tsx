"use client";

import * as React from "react";
import { X, Plus, MapPin, Tag, Target, Calendar, BarChart2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { SEOSettings } from "@/data/mock-settings";

interface SEOSettingsTabProps {
  data: SEOSettings;
  onChange: (updated: SEOSettings) => void;
}

export function SEOSettingsTab({ data, onChange }: SEOSettingsTabProps) {
  const [newLocation, setNewLocation] = React.useState("");
  const [newCategory, setNewCategory] = React.useState("");

  const handleAddLocation = () => {
    if (!newLocation.trim()) return;
    if (!data.primaryLocations.includes(newLocation.trim())) {
      onChange({
        ...data,
        primaryLocations: [...data.primaryLocations, newLocation.trim()],
      });
    }
    setNewLocation("");
  };

  const handleRemoveLocation = (locToRemove: string) => {
    onChange({
      ...data,
      primaryLocations: data.primaryLocations.filter((l) => l !== locToRemove),
    });
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (!data.priorityCategories.includes(newCategory.trim())) {
      onChange({
        ...data,
        priorityCategories: [...data.priorityCategories, newCategory.trim()],
      });
    }
    setNewCategory("");
  };

  const handleRemoveCategory = (catToRemove: string) => {
    onChange({
      ...data,
      priorityCategories: data.priorityCategories.filter((c) => c !== catToRemove),
    });
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          SEO Monitoring & Market Configuration
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          These settings define the default market and monitoring behavior for this client workspace.
        </p>
      </div>

      <div className="space-y-5">
        {/* Primary Market & Business Type Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Primary Market / Country
            </label>
            <Input
              value={data.primaryMarket}
              onChange={(e) => onChange({ ...data, primaryMarket: e.target.value })}
              placeholder="e.g. India, United States"
              className="mt-1.5"
              leftIcon={<Target className="h-4 w-4" />}
            />
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Primary Google Search domain country code (gl) and canonical SERP index.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Business Type
            </label>
            <Select
              value={data.businessType}
              onChange={(e) => onChange({ ...data, businessType: e.target.value })}
              className="mt-1.5"
            >
              <option value="D2C E-commerce">D2C E-commerce</option>
              <option value="B2B Wholesale / Marketplace">B2B Wholesale / Marketplace</option>
              <option value="Local Retail & Showrooms">Local Retail & Showrooms</option>
              <option value="SaaS & Digital Platform">SaaS & Digital Platform</option>
              <option value="Content / Media Publishing">Content / Media Publishing</option>
            </Select>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Informs AI keyword intent scoring (Commercial vs. Transactional vs. Informational).
            </p>
          </div>
        </div>

        {/* Primary Locations Chips */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Primary Target Locations
          </label>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-2">
            Target cities and regional geo-targets for localized keyword rank tracking.
          </p>

          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            {data.primaryLocations.map((loc) => (
              <span
                key={loc}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <MapPin className="h-3 w-3 text-slate-400" />
                <span>{loc}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveLocation(loc)}
                  aria-label={`Remove ${loc}`}
                  className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-sm">
            <Input
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddLocation();
                }
              }}
              placeholder="Add location (e.g. Mumbai)"
              className="text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddLocation}
              disabled={!newLocation.trim()}
              className="gap-1 shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </div>
        </div>

        {/* Priority Categories Chips */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Priority Product Categories
          </label>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-2">
            Focus categories prioritized for keyword cluster generation and product audits.
          </p>

          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            {data.priorityCategories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200/80 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <Tag className="h-3 w-3 text-blue-500 dark:text-blue-400" />
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCategory(cat)}
                  aria-label={`Remove ${cat}`}
                  className="rounded-full p-0.5 text-blue-400 hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900 dark:hover:text-blue-200"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-sm">
            <Input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="Add category (e.g. Dining Chairs)"
              className="text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddCategory}
              disabled={!newCategory.trim()}
              className="gap-1 shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Button>
          </div>
        </div>

        {/* Frequencies Grid */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Rank Tracking Frequency
            </label>
            <Select
              value={data.rankTrackingFrequency}
              onChange={(e) =>
                onChange({
                  ...data,
                  rankTrackingFrequency: e.target.value as SEOSettings["rankTrackingFrequency"],
                })
              }
              className="mt-1.5"
            >
              <option value="Daily">Daily (Every 24 hours at 00:00 UTC)</option>
              <option value="Weekly">Weekly (Every Monday at 00:00 UTC)</option>
              <option value="Manual Only">Manual Only (On-demand sync only)</option>
            </Select>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Determines how frequently BrandSure queries the SERP cluster engine.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Report Generation Frequency
            </label>
            <Select
              value={data.reportFrequency}
              onChange={(e) =>
                onChange({
                  ...data,
                  reportFrequency: e.target.value as SEOSettings["reportFrequency"],
                })
              }
              className="mt-1.5"
            >
              <option value="Weekly">Weekly Summary Reports</option>
              <option value="Monthly">Monthly Executive Reports</option>
              <option value="Both">Both Weekly & Monthly</option>
              <option value="Manual Only">Manual Only</option>
            </Select>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              Automatic PDF and interactive client dashboard report creation schedule.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
