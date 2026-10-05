"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import {
  Sliders,
  Building2,
  Globe,
  BellRing,
  FileText,
  X,
  Save,
  RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ClientTabsNav } from "@/components/clients/client-tabs-nav";
import { getClientById } from "@/data/mock-clients";
import { useToast } from "@/components/ui/toast";

export default function ClientSettingsPage() {
  const params = useParams();
  const clientId = (params?.id as string) || "wexley";
  const client = getClientById(clientId);
  const { showToast } = useToast();

  // General state
  const [name, setName] = React.useState(client.name);
  const [websiteUrl, setWebsiteUrl] = React.useState(client.websiteUrl);
  const [primaryDomain, setPrimaryDomain] = React.useState(client.domain);
  const [industry, setIndustry] = React.useState(client.industry);

  // SEO config state
  const [businessType, setBusinessType] = React.useState(client.businessType);
  const [primaryMarket, setPrimaryMarket] = React.useState(client.primaryMarket);
  const [primaryLocation, setPrimaryLocation] = React.useState(client.primaryLocation);
  const [language, setLanguage] = React.useState(client.language);
  const [timezone, setTimezone] = React.useState(client.timezone);

  // Categories chips
  const [categories, setCategories] = React.useState<string[]>(client.priorityCategories);
  const [newCatInput, setNewCatInput] = React.useState("");

  // Monitoring preferences
  const [rankFrequency, setRankFrequency] = React.useState<"Daily" | "Weekly">(
    client.rankTrackingFrequency
  );
  const [serpVolatilityAlerts, setSerpVolatilityAlerts] = React.useState(true);

  // Reporting preferences
  const [reportFrequency, setReportFrequency] = React.useState<"Weekly" | "Monthly">(
    client.reportFrequency
  );
  const [autoEmailReports, setAutoEmailReports] = React.useState(true);

  const [isSaving, setIsSaving] = React.useState(false);

  const handleAddCategory = () => {
    if (newCatInput.trim() && !categories.includes(newCatInput.trim())) {
      setCategories([...categories, newCatInput.trim()]);
      setNewCatInput("");
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories(categories.filter((c) => c !== cat));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      showToast({
        title: "Settings Saved",
        description: `Successfully updated SEO settings for ${name}.`,
        type: "success",
      });
    }, 600);
  };

  const handleReset = () => {
    setName(client.name);
    setWebsiteUrl(client.websiteUrl);
    setPrimaryDomain(client.domain);
    setIndustry(client.industry);
    setCategories(client.priorityCategories);
    showToast({
      title: "Changes Discarded",
      description: "Restored previous settings.",
      type: "info",
    });
  };

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title={`${client.name} Settings`}
        description="Configure SEO tracking parameters, geo-targeting, priorities, and automated reporting."
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients", href: "/clients" },
          { label: client.name, href: `/clients/${client.id}` },
          { label: "Settings" },
        ]}
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            isLoading={isSaving}
            onClick={handleSave}
            leftIcon={<Save className="h-3.5 w-3.5" />}
          >
            Save Changes
          </Button>
        }
        secondaryActions={
          <Button variant="outline" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
            Discard
          </Button>
        }
      />

      {/* Subnavigation Tabs */}
      <ClientTabsNav
        clientId={client.id}
        clientName={client.name}
        websiteUrl={client.websiteUrl}
      />

      <div className="space-y-6">
        {/* Section 1: General */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <Building2 className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              General Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Client Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Website URL
              </label>
              <Input
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="mt-1 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary Domain
              </label>
              <Input
                value={primaryDomain}
                onChange={(e) => setPrimaryDomain(e.target.value)}
                className="mt-1 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Industry
              </label>
              <Select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1"
              >
                <option value="Furniture">Furniture & Home Decor</option>
                <option value="Ecommerce">Fashion & Apparel</option>
                <option value="Consumer Electronics">Consumer Electronics</option>
                <option value="Health & Wellness">Health & Wellness</option>
                <option value="B2B SaaS">B2B SaaS</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Section 2: SEO Configuration */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <Globe className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              SEO Configuration & Geo Target
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Business Type
              </label>
              <Select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="mt-1"
              >
                <option value="Ecommerce">Ecommerce (Product Catalog)</option>
                <option value="Lead Generation">Lead Generation</option>
                <option value="B2B SaaS">B2B SaaS</option>
                <option value="Local Services">Local Services</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Search Engine Language
              </label>
              <Select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Spanish">Spanish</option>
                <option value="German">German</option>
              </Select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary Market
              </label>
              <Input
                value={primaryMarket}
                onChange={(e) => setPrimaryMarket(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Primary Location
              </label>
              <Input
                value={primaryLocation}
                onChange={(e) => setPrimaryLocation(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Timezone
              </label>
              <Select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
              </Select>
            </div>
          </div>
        </div>

        {/* Section 3: Market & Location - Priority Categories */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Priority Categories
              </h2>
            </div>
            <Badge variant="neutral" className="text-xs">
              {categories.length} Categories Active
            </Badge>
          </div>

          <p className="text-xs text-slate-500 mb-3">
            Core category clusters monitored by BrandSure for ranking movements and competitor gaps.
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/50"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveCategory(cat)}
                  className="text-blue-500 hover:text-blue-800 dark:hover:text-blue-200"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 max-w-sm">
            <Input
              value={newCatInput}
              onChange={(e) => setNewCatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="Add new category..."
              className="h-8 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddCategory}
              className="h-8 text-xs shrink-0"
            >
              Add
            </Button>
          </div>
        </div>

        {/* Section 4: Monitoring Preferences */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <BellRing className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monitoring Preferences
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                Rank Tracking Frequency
              </span>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rankFreq"
                    checked={rankFrequency === "Daily"}
                    onChange={() => setRankFrequency("Daily")}
                    className="accent-blue-600"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    Daily SERP Polling (High-intent keywords)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rankFreq"
                    checked={rankFrequency === "Weekly"}
                    onChange={() => setRankFrequency("Weekly")}
                    className="accent-blue-600"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    Weekly SERP Polling
                  </span>
                </label>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <Checkbox
                label="SERP Volatility Anomaly Alerts"
                description="Notify client and agency admins when keywords move by more than 5 positions."
                checked={serpVolatilityAlerts}
                onChange={(e) => setSerpVolatilityAlerts(e.target.checked)}
              />
            </div>
          </div>
        </div>

        {/* Section 5: Reporting Preferences (Visual Section) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <FileText className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reporting Preferences
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                Automated Digest Frequency
              </span>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="reportFreq"
                    checked={reportFrequency === "Weekly"}
                    onChange={() => setReportFrequency("Weekly")}
                    className="accent-blue-600"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    Weekly Performance Digest (Monday 8:00 AM)
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="reportFreq"
                    checked={reportFrequency === "Monthly"}
                    onChange={() => setReportFrequency("Monthly")}
                    className="accent-blue-600"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    Monthly Executive Briefing (1st of month)
                  </span>
                </label>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <Checkbox
                label="Dispatch automated PDF report to Client Admins"
                description="Include executive rank movement charts, organic traffic changes, and priority action recommendations."
                checked={autoEmailReports}
                onChange={(e) => setAutoEmailReports(e.target.checked)}
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-3">
          <Button variant="outline" size="sm" onClick={handleReset}>
            Discard Changes
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={isSaving}
            onClick={handleSave}
            leftIcon={<Save className="h-3.5 w-3.5" />}
          >
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
