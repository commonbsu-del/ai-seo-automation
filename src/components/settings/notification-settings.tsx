"use client";

import * as React from "react";
import { Bell, Mail, TrendingUp, ShoppingBag, Users2, CheckSquare, FileText } from "lucide-react";
import type { NotificationSettings, AlertDelivery } from "@/data/mock-settings";

interface NotificationSettingsTabProps {
  data: NotificationSettings;
  onChange: (updated: NotificationSettings) => void;
}

export function NotificationSettingsTab({ data, onChange }: NotificationSettingsTabProps) {
  const updateDelivery = (
    section: keyof NotificationSettings,
    alertKey: string,
    channel: keyof AlertDelivery,
    val: boolean
  ) => {
    onChange({
      ...data,
      [section]: {
        ...data[section],
        [alertKey]: {
          // @ts-expect-error dynamic access
          ...data[section][alertKey],
          [channel]: val,
        },
      },
    });
  };

  const renderSectionHeader = (title: string, icon: React.ReactNode) => (
    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <div className="text-slate-500 dark:text-slate-400">{icon}</div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          {title}
        </h3>
      </div>
      <div className="flex items-center gap-6 text-[11px] font-medium text-slate-500 dark:text-slate-400 pr-1">
        <span className="w-12 text-center">In App</span>
        <span className="w-12 text-center">Email</span>
      </div>
    </div>
  );

  const renderToggleRow = (
    label: string,
    description: string,
    delivery: AlertDelivery,
    onToggleInApp: (val: boolean) => void,
    onToggleEmail: (val: boolean) => void
  ) => (
    <div className="flex items-center justify-between py-2.5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors">
      <div className="pr-4">
        <p className="text-xs font-medium text-slate-900 dark:text-slate-100">{label}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <div className="flex items-center gap-6 shrink-0">
        {/* In-app toggle */}
        <div className="w-12 flex justify-center">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={delivery.inApp}
              onChange={(e) => onToggleInApp(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-3.5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Email toggle */}
        <div className="w-12 flex justify-center">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={delivery.email}
              onChange={(e) => onToggleEmail(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-8 h-4.5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-3.5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Notification Preferences
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Control which operational events trigger immediate in-app notifications and email summaries.
        </p>
      </div>

      <div className="space-y-6">
        {/* Section 1: Ranking Alerts */}
        <div className="space-y-1">
          {renderSectionHeader("Ranking Alerts", <TrendingUp className="h-4 w-4 text-blue-500" />)}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {renderToggleRow(
              "Notify when keyword enters Top 10",
              "Alert when an indexed keyword moves into positions 1 through 10 on Google.",
              data.rankingAlerts.top10Enter,
              (v) => updateDelivery("rankingAlerts", "top10Enter", "inApp", v),
              (v) => updateDelivery("rankingAlerts", "top10Enter", "email", v)
            )}
            {renderToggleRow(
              "Notify when keyword leaves Top 10",
              "Alert when a high-priority keyword drops out of the first page.",
              data.rankingAlerts.top10Leave,
              (v) => updateDelivery("rankingAlerts", "top10Leave", "inApp", v),
              (v) => updateDelivery("rankingAlerts", "top10Leave", "email", v)
            )}
            {renderToggleRow(
              "Notify on significant ranking drop",
              "Triggered when any tracked keyword drops more than 5 positions in a single check.",
              data.rankingAlerts.significantDrop,
              (v) => updateDelivery("rankingAlerts", "significantDrop", "inApp", v),
              (v) => updateDelivery("rankingAlerts", "significantDrop", "email", v)
            )}
            {renderToggleRow(
              "Notify on new ranking keyword",
              "Alert when Google Search Console detects an unmonitored query ranking in the Top 50.",
              data.rankingAlerts.newRankingKeyword,
              (v) => updateDelivery("rankingAlerts", "newRankingKeyword", "inApp", v),
              (v) => updateDelivery("rankingAlerts", "newRankingKeyword", "email", v)
            )}
          </div>
        </div>

        {/* Section 2: Product SEO Alerts */}
        <div className="space-y-1">
          {renderSectionHeader("Product SEO Alerts", <ShoppingBag className="h-4 w-4 text-amber-500" />)}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {renderToggleRow(
              "Notify on critical Product SEO issue",
              "Alert on missing canonical tags, 404 indexing errors, or empty structured data.",
              data.productAlerts.criticalIssue,
              (v) => updateDelivery("productAlerts", "criticalIssue", "inApp", v),
              (v) => updateDelivery("productAlerts", "criticalIssue", "email", v)
            )}
            {renderToggleRow(
              "Notify when new product audit completes",
              "Send summary when automated catalog crawl and score recalculation finishes.",
              data.productAlerts.auditComplete,
              (v) => updateDelivery("productAlerts", "auditComplete", "inApp", v),
              (v) => updateDelivery("productAlerts", "auditComplete", "email", v)
            )}
          </div>
        </div>

        {/* Section 3: Competitor Alerts */}
        <div className="space-y-1">
          {renderSectionHeader("Competitor Alerts", <Users2 className="h-4 w-4 text-purple-500" />)}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {renderToggleRow(
              "Notify on confirmed competitor website changes",
              "Triggered when sitemap audit detects confirmed updates on tracked competitor domains.",
              data.competitorAlerts.websiteChanges,
              (v) => updateDelivery("competitorAlerts", "websiteChanges", "inApp", v),
              (v) => updateDelivery("competitorAlerts", "websiteChanges", "email", v)
            )}
            {renderToggleRow(
              "Notify on important keyword gaps",
              "Alert when high-volume keywords are newly captured by tracked competitors.",
              data.competitorAlerts.keywordGaps,
              (v) => updateDelivery("competitorAlerts", "keywordGaps", "inApp", v),
              (v) => updateDelivery("competitorAlerts", "keywordGaps", "email", v)
            )}
            {renderToggleRow(
              "Notify on competitor ranking movement",
              "Alert when a competitor outranks your domain on designated benchmark terms.",
              data.competitorAlerts.rankingMovement,
              (v) => updateDelivery("competitorAlerts", "rankingMovement", "inApp", v),
              (v) => updateDelivery("competitorAlerts", "rankingMovement", "email", v)
            )}
          </div>
        </div>

        {/* Section 4: Task Notifications */}
        <div className="space-y-1">
          {renderSectionHeader("Task Notifications", <CheckSquare className="h-4 w-4 text-emerald-500" />)}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {renderToggleRow(
              "Task assigned to me",
              "Notify when an SEO optimization task is assigned to your account.",
              data.taskAlerts.assignedToMe,
              (v) => updateDelivery("taskAlerts", "assignedToMe", "inApp", v),
              (v) => updateDelivery("taskAlerts", "assignedToMe", "email", v)
            )}
            {renderToggleRow(
              "Task overdue",
              "Alert when a pending SEO task passes its target due date without completion.",
              data.taskAlerts.overdue,
              (v) => updateDelivery("taskAlerts", "overdue", "inApp", v),
              (v) => updateDelivery("taskAlerts", "overdue", "email", v)
            )}
            {renderToggleRow(
              "Task completed",
              "Notify when a team member completes an assigned action item.",
              data.taskAlerts.completed,
              (v) => updateDelivery("taskAlerts", "completed", "inApp", v),
              (v) => updateDelivery("taskAlerts", "completed", "email", v)
            )}
            {renderToggleRow(
              "Approval required",
              "Immediate notification when an on-page recommendation requires client sign-off.",
              data.taskAlerts.approvalRequired,
              (v) => updateDelivery("taskAlerts", "approvalRequired", "inApp", v),
              (v) => updateDelivery("taskAlerts", "approvalRequired", "email", v)
            )}
          </div>
        </div>

        {/* Section 5: Report Notifications */}
        <div className="space-y-1">
          {renderSectionHeader("Report Notifications", <FileText className="h-4 w-4 text-indigo-500" />)}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {renderToggleRow(
              "Weekly report ready",
              "Send notification when automated weekly summary PDF and viewer are compiled.",
              data.reportAlerts.weeklyReady,
              (v) => updateDelivery("reportAlerts", "weeklyReady", "inApp", v),
              (v) => updateDelivery("reportAlerts", "weeklyReady", "email", v)
            )}
            {renderToggleRow(
              "Monthly report ready",
              "Send executive overview notification upon monthly compilation completion.",
              data.reportAlerts.monthlyReady,
              (v) => updateDelivery("reportAlerts", "monthlyReady", "inApp", v),
              (v) => updateDelivery("reportAlerts", "monthlyReady", "email", v)
            )}
            {renderToggleRow(
              "Report generation failed",
              "Alert agency administrators if scheduled export pipeline encounters an issue.",
              data.reportAlerts.generationFailed,
              (v) => updateDelivery("reportAlerts", "generationFailed", "inApp", v),
              (v) => updateDelivery("reportAlerts", "generationFailed", "email", v)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
