"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Building2,
  Globe,
  Plus,
  X,
  UploadCloud,
  CheckCircle2,
  Users,
  PlugZap,
  Sliders,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  Search,
  BarChart2,
  ShoppingBag,
  Shield,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator } from "@/components/ui/status-indicator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { InviteUserDialog } from "@/components/clients/invite-user-dialog";
import { PLATFORM_SERVICES, ROLE_DEFINITIONS, type ClientRole } from "@/data/mock-clients";
import { useToast } from "@/components/ui/toast";

interface WizardUser {
  id: string;
  name: string;
  email: string;
  role: ClientRole;
  status: "Active" | "Pending Invitation";
}

interface IntegrationState {
  connected: boolean;
  property?: string;
  account?: string;
  storeDomain?: string;
}

const STEPS = [
  { id: 1, title: "Client Details", icon: Building2 },
  { id: 2, title: "SEO Setup", icon: Sliders },
  { id: 3, title: "Integrations", icon: PlugZap },
  { id: 4, title: "Users", icon: Users },
  { id: 5, title: "Review", icon: FileCheck2 },
];

export default function AddClientWizardPage() {
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = React.useState(1);

  // Step 1: Client Details
  const [clientName, setClientName] = React.useState("Wexley");
  const [websiteUrl, setWebsiteUrl] = React.useState("https://wexley.in");
  const [industry, setIndustry] = React.useState("Furniture");
  const [country, setCountry] = React.useState("India");
  const [timezone, setTimezone] = React.useState("Asia/Kolkata");
  const [logoFile, setLogoFile] = React.useState<string | null>("wexley-logo.png");
  const [step1Errors, setStep1Errors] = React.useState<Record<string, string>>({});

  // Step 2: SEO Setup
  const [primaryDomain, setPrimaryDomain] = React.useState("wexley.in");
  const [primaryMarket, setPrimaryMarket] = React.useState("India");
  const [primaryLocation, setPrimaryLocation] = React.useState("Bangalore");
  const [language, setLanguage] = React.useState("English");
  const [businessType, setBusinessType] = React.useState("Ecommerce");
  const [categories, setCategories] = React.useState<string[]>([
    "Sofas",
    "Sofa Beds",
    "Recliners",
    "Beds",
  ]);
  const [newCategoryInput, setNewCategoryInput] = React.useState("");

  // Step 3: Integrations
  const [gscState, setGscState] = React.useState<IntegrationState>({
    connected: false,
    property: "",
    account: "",
  });
  const [ga4State, setGa4State] = React.useState<IntegrationState>({
    connected: false,
    property: "",
    account: "",
  });
  const [shopifyState, setShopifyState] = React.useState<IntegrationState>({
    connected: false,
    storeDomain: "",
  });

  // Modals for Integrations
  const [isGscModalOpen, setIsGscModalOpen] = React.useState(false);
  const [selectedGscProperty, setSelectedGscProperty] = React.useState("");

  const [isGa4ModalOpen, setIsGa4ModalOpen] = React.useState(false);
  const [ga4Account, setGa4Account] = React.useState("");
  const [ga4Property, setGa4Property] = React.useState("");

  const [isShopifyModalOpen, setIsShopifyModalOpen] = React.useState(false);
  const [shopifyDomainInput, setShopifyDomainInput] = React.useState("");

  // Step 4: Users
  const [usersList, setUsersList] = React.useState<WizardUser[]>([
    {
      id: "u-1",
      name: "Akhil",
      email: "akhil@brandsure.example",
      role: "Agency Admin",
      status: "Active",
    },
    {
      id: "u-2",
      name: "John",
      email: "john@wexley.example",
      role: "Client Admin",
      status: "Active",
    },
    {
      id: "u-3",
      name: "SEO Operations",
      email: "seo@wexley.example",
      role: "Viewer",
      status: "Pending Invitation",
    },
  ]);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = React.useState(false);

  // Step 5: Review & Creation
  const [isCreating, setIsCreating] = React.useState(false);
  const [isCreatedSuccess, setIsCreatedSuccess] = React.useState(false);

  // Validation for Step 1
  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!clientName.trim()) errors.clientName = "Client Name is required";
    if (!websiteUrl.trim()) {
      errors.websiteUrl = "Website URL is required";
    } else if (!/^https?:\/\//i.test(websiteUrl.trim())) {
      errors.websiteUrl = "Website URL must start with http:// or https://";
    }
    setStep1Errors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleAddCategory = () => {
    if (newCategoryInput.trim() && !categories.includes(newCategoryInput.trim())) {
      setCategories([...categories, newCategoryInput.trim()]);
      setNewCategoryInput("");
    }
  };

  const handleRemoveCategory = (cat: string) => {
    setCategories(categories.filter((c) => c !== cat));
  };

  const handleCreateClient = () => {
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setIsCreatedSuccess(true);
      showToast({
        title: "Client Created",
        description: `${clientName} workspace created successfully!`,
        type: "success",
      });
    }, 900);
  };

  return (
    <div className="space-y-6 pb-16 max-w-4xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Add Client Workspace"
        description="Onboard a new client company into BrandSure SEO automation."
        breadcrumbs={[
          { label: "Platform", href: "/dashboard" },
          { label: "Clients", href: "/clients" },
          { label: "New Client" },
        ]}
      />

      {/* Stepper Progress Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          {STEPS.map((step, idx) => {
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <React.Fragment key={step.id}>
                {idx > 0 && (
                  <div
                    className={`hidden sm:block flex-1 h-[2px] mx-2 transition-colors ${
                      currentStep >= step.id ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                )}
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => {
                    // Allow navigating back to completed steps
                    if (step.id < currentStep) setCurrentStep(step.id);
                  }}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all ${
                      isCompleted
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                        ? "bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900/40"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4 stroke-[3]" /> : step.id}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span
                      className={`text-xs font-medium leading-none ${
                        isCurrent
                          ? "text-blue-600 dark:text-blue-400 font-semibold"
                          : isCompleted
                          ? "text-slate-800 dark:text-slate-200"
                          : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Compact Mobile Title */}
        <div className="sm:hidden mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-blue-600 flex items-center justify-between">
          <span>
            Step {currentStep} of 5: {STEPS[currentStep - 1].title}
          </span>
        </div>
      </div>

      {/* Main Step Container */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* ================= STEP 1: CLIENT DETAILS ================= */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in-50">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                1. Client Company Information
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter the primary business and domain identifiers for this client workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Client Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (step1Errors.clientName) setStep1Errors({ ...step1Errors, clientName: "" });
                  }}
                  placeholder="e.g. Wexley"
                  error={!!step1Errors.clientName}
                  errorMessage={step1Errors.clientName}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Website URL <span className="text-red-500">*</span>
                </label>
                <Input
                  value={websiteUrl}
                  onChange={(e) => {
                    setWebsiteUrl(e.target.value);
                    if (step1Errors.websiteUrl) setStep1Errors({ ...step1Errors, websiteUrl: "" });
                  }}
                  placeholder="https://wexley.in"
                  leftIcon={<Globe className="h-4 w-4" />}
                  error={!!step1Errors.websiteUrl}
                  errorMessage={step1Errors.websiteUrl}
                  className="mt-1"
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
                  <option value="B2B SaaS">B2B SaaS / Software</option>
                </Select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Country
                </label>
                <Select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1"
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Singapore">Singapore</option>
                </Select>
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
                  <option value="Asia/Kolkata">Asia/Kolkata (IST +5:30)</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                </Select>
              </div>

              {/* Optional Logo Upload UI Mock */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Client Logo (Optional)
                </label>
                <div className="mt-1 flex items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex items-center gap-2">
                    <UploadCloud className="h-4 w-4 text-slate-400" />
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {logoFile ? logoFile : "PNG, SVG or JPG (max 2MB)"}
                    </span>
                  </div>
                  {logoFile ? (
                    <button
                      type="button"
                      onClick={() => setLogoFile(null)}
                      className="text-xs text-slate-400 hover:text-red-500"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLogoFile("wexley-logo.png")}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Browse
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Step 1 Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Link href="/clients">
                <Button variant="outline" size="sm">
                  Cancel
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Continue to SEO Setup
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: SEO SETUP ================= */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in-50">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                2. SEO & Market Configuration
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Define the primary domain, geo-targeting, language, and core category priorities.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Domain
                </label>
                <Input
                  value={primaryDomain}
                  onChange={(e) => setPrimaryDomain(e.target.value)}
                  placeholder="wexley.in"
                  className="mt-1 font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Market
                </label>
                <Input
                  value={primaryMarket}
                  onChange={(e) => setPrimaryMarket(e.target.value)}
                  placeholder="India"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Location / Metro
                </label>
                <Input
                  value={primaryLocation}
                  onChange={(e) => setPrimaryLocation(e.target.value)}
                  placeholder="Bangalore"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Language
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
            </div>

            {/* Priority Categories Chips */}
            <div className="pt-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Priority Categories (Seed SEO Taxonomy)
              </label>
              <p className="text-[11px] text-slate-400 mb-2">
                BrandSure uses these seed terms to focus rank tracking and competitive intelligence.
              </p>

              {/* Chips container */}
              <div className="flex flex-wrap gap-2 mb-3">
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

              {/* Add chip input */}
              <div className="flex items-center gap-2 max-w-sm">
                <Input
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="e.g. Dining Tables"
                  className="h-8 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddCategory}
                  className="h-8 text-xs shrink-0"
                >
                  Add Chip
                </Button>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Continue to Integrations
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: INTEGRATIONS ================= */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in-50">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                3. Client Data Source Integrations
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Connect client-owned Google Search Console, Analytics, and Store catalogs.
              </p>
            </div>

            {/* Client-Owned Data Sources */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Card 1: GSC */}
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <Search className="h-4 w-4" />
                    </div>
                    {gscState.connected ? (
                      <StatusIndicator status="Connected" label="Connected" />
                    ) : (
                      <StatusIndicator status="Disconnected" label="Not Connected" />
                    )}
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Google Search Console
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Monitor search queries, organic impressions, and indexed pages.
                  </p>
                  {gscState.connected && (
                    <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-800 rounded font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      <div>Property: {gscState.property}</div>
                      <div className="truncate">Acc: {gscState.account}</div>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-2">
                  {gscState.connected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsGscModalOpen(true)}
                    >
                      Manage Property
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsGscModalOpen(true)}
                    >
                      Connect GSC
                    </Button>
                  )}
                </div>
              </div>

              {/* Card 2: GA4 */}
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                      <BarChart2 className="h-4 w-4" />
                    </div>
                    {ga4State.connected ? (
                      <StatusIndicator status="Connected" label="Connected" />
                    ) : (
                      <StatusIndicator status="Disconnected" label="Not Connected" />
                    )}
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Google Analytics 4
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Track conversions, bounce rates, and landing page sessions.
                  </p>
                  {ga4State.connected && (
                    <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-800 rounded font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      <div>Property: {ga4State.property}</div>
                      <div>ID: 123456789</div>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-2">
                  {ga4State.connected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsGa4ModalOpen(true)}
                    >
                      Manage Property
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsGa4ModalOpen(true)}
                    >
                      Connect GA4
                    </Button>
                  )}
                </div>
              </div>

              {/* Card 3: Shopify */}
              <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    {shopifyState.connected ? (
                      <StatusIndicator status="Connected" label="Connected" />
                    ) : (
                      <StatusIndicator status="Disconnected" label="Not Connected" />
                    )}
                  </div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Shopify Store
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Catalog sync, inventory counts, and automated collection schema.
                  </p>
                  {shopifyState.connected && (
                    <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-800 rounded font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      <div className="truncate">Store: {shopifyState.storeDomain}</div>
                      <div>Status: Synced</div>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-2">
                  {shopifyState.connected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsShopifyModalOpen(true)}
                    >
                      Manage Store
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-xs h-7"
                      onClick={() => setIsShopifyModalOpen(true)}
                    >
                      Connect Shopify
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Agency/Platform Infrastructure (Visually Separated) */}
            <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Platform Services
                  </span>
                </div>
                <Badge variant="default" className="text-[10px]">
                  Managed by BrandSure
                </Badge>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">
                These core agency engines power rank polling and LLM optimization. No client setup required.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {PLATFORM_SERVICES.map((srv) => (
                  <div
                    key={srv.name}
                    className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[11px]">{srv.provider}</span>
                      <StatusIndicator status="Active" showDotOnly />
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2">{srv.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 3 Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Continue to Users
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 4: USERS ================= */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-in fade-in-50">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  4. Users with Access
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Invite client stakeholders or agency colleagues to access {clientName} workspace.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => setIsInviteDialogOpen(true)}
              >
                + Invite User
              </Button>
            </div>

            {/* Users Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                    <th className="px-4 py-2.5 font-semibold text-[11px]">Name</th>
                    <th className="px-4 py-2.5 font-semibold text-[11px]">Email</th>
                    <th className="px-4 py-2.5 font-semibold text-[11px]">Role</th>
                    <th className="px-4 py-2.5 font-semibold text-[11px]">Status</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-[11px]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {usersList.map((user) => {
                    const roleDef = ROLE_DEFINITIONS[user.role];
                    return (
                      <tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {user.name}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-500 text-[11px]">
                          {user.email}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={roleDef.badgeVariant} className="text-[10px]">
                            {user.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {user.status === "Active" ? (
                            <StatusIndicator status="Active" label="Active" />
                          ) : (
                            <Badge variant="warning" className="text-[10px]">
                              Invitation Pending
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setUsersList(usersList.filter((u) => u.id !== user.id))}
                            className="text-[11px] text-slate-400 hover:text-red-500"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Step 4 Actions */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Continue to Review
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 5: REVIEW ================= */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-in fade-in-50">
            {isCreatedSuccess ? (
              /* Success Screen */
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 shadow-md shadow-emerald-500/10">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {clientName} Workspace Created Successfully
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                    The client environment is provisioned with {categories.length} priority categories,{" "}
                    {usersList.length} user assignments, and data connectors.
                  </p>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <Link href={`/clients/${clientName.toLowerCase()}`}>
                    <Button variant="outline" size="default">
                      View Workspace Details
                    </Button>
                  </Link>
                  <Link href={`/dashboard?client=${clientName.toLowerCase()}`}>
                    <Button variant="primary" size="default" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Open {clientName} Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              /* Review Summary */
              <>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    5. Review Client Configuration
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Confirm setup settings before activating this client workspace.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Client Info Card */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Client Information
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400">Client Name:</span>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {clientName}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Website:</span>
                        <p className="font-mono text-slate-800 dark:text-slate-200">
                          {websiteUrl}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Industry:</span>
                        <p className="text-slate-800 dark:text-slate-200">{industry}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Country & Timezone:</span>
                        <p className="text-slate-800 dark:text-slate-200">
                          {country} ({timezone})
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* SEO Configuration Card */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        SEO Configuration
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400">Primary Domain:</span>
                        <p className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {primaryDomain}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Market & Location:</span>
                        <p className="text-slate-800 dark:text-slate-200">
                          {primaryMarket} ({primaryLocation})
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-400">Business Type:</span>
                        <p className="text-slate-800 dark:text-slate-200">{businessType}</p>
                      </div>
                      <div>
                        <span className="text-slate-400">Language:</span>
                        <p className="text-slate-800 dark:text-slate-200">{language}</p>
                      </div>
                    </div>
                    <div className="pt-2">
                      <span className="text-slate-400 text-[10px] uppercase">
                        Priority Categories ({categories.length}):
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {categories.map((c) => (
                          <Badge key={c} variant="neutral" className="text-[10px]">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Integrations Card */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Integrations
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(3)}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span>Search Console:</span>
                        {gscState.connected ? (
                          <StatusIndicator status="Connected" label="Connected" />
                        ) : (
                          <StatusIndicator status="Disconnected" label="Not Connected" />
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Google Analytics 4:</span>
                        {ga4State.connected ? (
                          <StatusIndicator status="Connected" label="Connected" />
                        ) : (
                          <StatusIndicator status="Disconnected" label="Not Connected" />
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Shopify Store:</span>
                        {shopifyState.connected ? (
                          <StatusIndicator status="Connected" label="Connected" />
                        ) : (
                          <StatusIndicator status="Disconnected" label="Not Connected" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Users Card */}
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Authorized Users
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(4)}
                        className="text-[11px] text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {usersList.filter((u) => u.status === "Active").length} Active,{" "}
                        {usersList.filter((u) => u.status === "Pending Invitation").length} Pending Invitation
                      </p>
                      <ul className="text-slate-500 divide-y divide-slate-100 dark:divide-slate-800 pt-1">
                        {usersList.map((u) => (
                          <li key={u.id} className="py-1 flex items-center justify-between">
                            <span>
                              {u.name} ({u.role})
                            </span>
                            <span className="font-mono text-[10px]">{u.email}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Step 5 Actions */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={handleBack} leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={isCreating}
                    onClick={handleCreateClient}
                    rightIcon={<Check className="h-3.5 w-3.5 stroke-[3]" />}
                  >
                    Create Client Workspace
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ================= MODAL: CONNECT GSC ================= */}
      <Dialog open={isGscModalOpen} onOpenChange={setIsGscModalOpen}>
        <DialogContent title="Connect Google Search Console">
          <DialogHeader>
            <DialogTitle>Connect Google Search Console</DialogTitle>
            <DialogDescription>
              Select the authenticated Google property for {clientName}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Google Account
              </label>
              <div className="mt-1 p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                marketing@wexley.example
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Available Properties
              </label>
              <div className="mt-1.5 space-y-2">
                <label className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                  <input
                    type="radio"
                    name="gsc-prop"
                    checked={selectedGscProperty === (primaryDomain ? `sc-domain:${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}` : "sc-domain:domain.com")}
                    onChange={() => setSelectedGscProperty(primaryDomain ? `sc-domain:${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}` : "sc-domain:domain.com")}
                    className="accent-blue-600"
                  />
                  <span className="font-mono text-xs">{primaryDomain ? `sc-domain:${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}` : "sc-domain:domain.com"} (Domain Property)</span>
                </label>

                <label className="flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 cursor-pointer">
                  <input
                    type="radio"
                    name="gsc-prop"
                    checked={selectedGscProperty === (primaryDomain ? `https://${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}/` : "https://domain.com/")}
                    onChange={() => setSelectedGscProperty(primaryDomain ? `https://${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}/` : "https://domain.com/")}
                    className="accent-blue-600"
                  />
                  <span className="font-mono text-xs">{primaryDomain ? `https://${primaryDomain.replace(/^https?:\/\//, "").replace(/\/$/, "")}/` : "https://domain.com/"} (URL-Prefix)</span>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsGscModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setGscState({
                  connected: true,
                  property: selectedGscProperty,
                  account: "marketing@wexley.example",
                });
                setIsGscModalOpen(false);
                showToast({
                  title: "GSC Connected",
                  description: `Connected ${selectedGscProperty}`,
                  type: "success",
                });
              }}
            >
              Connect Property
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: CONNECT GA4 ================= */}
      <Dialog open={isGa4ModalOpen} onOpenChange={setIsGa4ModalOpen}>
        <DialogContent title="Connect Google Analytics 4">
          <DialogHeader>
            <DialogTitle>Connect Google Analytics 4</DialogTitle>
            <DialogDescription>
              Select GA4 measurement stream for session & conversion telemetry.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                GA4 Account
              </label>
              <Input
                value={ga4Account}
                onChange={(e) => setGa4Account(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Property Name
              </label>
              <Input
                value={ga4Property}
                onChange={(e) => setGa4Property(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Property ID
              </label>
              <Input value="123456789" readOnly className="mt-1 font-mono text-slate-500" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsGa4ModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setGa4State({
                  connected: true,
                  property: ga4Property,
                  account: "marketing@wexley.example",
                });
                setIsGa4ModalOpen(false);
                showToast({
                  title: "GA4 Connected",
                  description: `Connected ${ga4Property}`,
                  type: "success",
                });
              }}
            >
              Connect GA4 Property
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: CONNECT SHOPIFY ================= */}
      <Dialog open={isShopifyModalOpen} onOpenChange={setIsShopifyModalOpen}>
        <DialogContent title="Connect Shopify Store">
          <DialogHeader>
            <DialogTitle>Connect Shopify Store</DialogTitle>
            <DialogDescription>
              Enter the store domain to sync product titles, canonical handles, and collections.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Store Domain
              </label>
              <Input
                value={shopifyDomainInput}
                onChange={(e) => setShopifyDomainInput(e.target.value)}
                placeholder={primaryDomain ? `${primaryDomain.split(".")[0]}.myshopify.com` : "store.myshopify.com"}
                className="mt-1 font-mono"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Must match your myshopify.com administrative domain.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsShopifyModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setShopifyState({
                  connected: true,
                  storeDomain: shopifyDomainInput,
                });
                setIsShopifyModalOpen(false);
                showToast({
                  title: "Shopify Connected",
                  description: `Connected ${shopifyDomainInput}`,
                  type: "success",
                });
              }}
            >
              Connect Store
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================= MODAL: INVITE USER ================= */}
      <InviteUserDialog
        open={isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        clientName={clientName}
        onUserInvited={(newUser) => {
          setUsersList([
            ...usersList,
            {
              id: `u-${Date.now()}`,
              name: newUser.email.split("@")[0],
              email: newUser.email,
              role: newUser.role,
              status: "Pending Invitation",
            },
          ]);
        }}
      />
    </div>
  );
}
