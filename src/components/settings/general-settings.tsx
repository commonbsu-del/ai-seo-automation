"use client";

import * as React from "react";
import { Globe, Clock, Languages, Calendar, DollarSign, Building } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { GeneralSettings } from "@/data/mock-settings";

interface GeneralSettingsTabProps {
  data: GeneralSettings;
  onChange: (updated: GeneralSettings) => void;
}

export function GeneralSettingsTab({ data, onChange }: GeneralSettingsTabProps) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          General Workspace Information
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Basic brand profile, public canonical address, and localization preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Client Name */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Client Name
          </label>
          <Input
            value={data.clientName}
            onChange={(e) => onChange({ ...data, clientName: e.target.value })}
            placeholder="e.g. Wexley"
            className="mt-1.5"
            leftIcon={<Building className="h-4 w-4" />}
          />
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Displayed across reports, topbar navigation, and approval sheets.
          </p>
        </div>

        {/* Website URL */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Website URL
          </label>
          <Input
            value={data.websiteUrl}
            onChange={(e) => onChange({ ...data, websiteUrl: e.target.value })}
            placeholder="https://example.com"
            className="mt-1.5 font-mono text-xs"
            leftIcon={<Globe className="h-4 w-4" />}
          />
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Base canonical protocol and domain used for audit crawlers and SERP matching.
          </p>
        </div>

        {/* Timezone */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Timezone
          </label>
          <Select
            value={data.timezone}
            onChange={(e) => onChange({ ...data, timezone: e.target.value })}
            className="mt-1.5"
          >
            <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</option>
            <option value="America/New_York">America/New_York (EST -05:00)</option>
            <option value="America/Los_Angeles">America/Los_Angeles (PST -08:00)</option>
            <option value="Europe/London">Europe/London (GMT +00:00)</option>
            <option value="Europe/Berlin">Europe/Berlin (CET +01:00)</option>
            <option value="Asia/Dubai">Asia/Dubai (GST +04:00)</option>
            <option value="Asia/Singapore">Asia/Singapore (SGT +08:00)</option>
          </Select>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Controls daily rank scraping schedule and weekly report generation triggers.
          </p>
        </div>

        {/* Language */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Interface & Report Language
          </label>
          <Select
            value={data.language}
            onChange={(e) => onChange({ ...data, language: e.target.value })}
            className="mt-1.5"
          >
            <option value="English">English</option>
            <option value="Spanish">Español (Spanish)</option>
            <option value="French">Français (French)</option>
            <option value="German">Deutsch (German)</option>
            <option value="Hindi">हिन्दी (Hindi)</option>
          </Select>
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
            Language used for AI SEO brief recommendations and client report exports.
          </p>
        </div>

        {/* Date Format */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Date Format
          </label>
          <Select
            value={data.dateFormat}
            onChange={(e) => onChange({ ...data, dateFormat: e.target.value })}
            className="mt-1.5"
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 12/09/2026)</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 09/12/2026)</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-09-12)</option>
          </Select>
        </div>

        {/* Currency */}
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Currency
          </label>
          <Select
            value={data.currency}
            onChange={(e) => onChange({ ...data, currency: e.target.value })}
            className="mt-1.5"
          >
            <option value="INR (₹)">INR (₹) — Indian Rupee</option>
            <option value="USD ($)">USD ($) — US Dollar</option>
            <option value="EUR (€)">EUR (€) — Euro</option>
            <option value="GBP (£)">GBP (£) — British Pound</option>
          </Select>
        </div>
      </div>

      {/* Security notice regarding client_id */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          Internal workspace identifiers and database encryption scopes are managed automatically by BrandSure. Client ID is not exposed to standard users.
        </p>
      </div>
    </div>
  );
}
