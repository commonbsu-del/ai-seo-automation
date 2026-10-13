export interface NormalizedManagerSource {
  id: string;
  name: string;
  freshness?: string;
  type?: "live" | "fresh" | "cached" | "historical";
}

export interface NormalizedRecommendedAction {
  id: string;
  priority?: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  description: string;
  related_entity?: string;
  action_href?: string;
  impact?: string;
}

export interface NormalizedResultBlock {
  type: string;
  title?: string;
  data: Record<string, unknown>;
}

export interface NormalizedLink {
  label: string;
  href: string;
}

export interface NormalizedManagerOutput {
  status: "completed" | "analyzing" | "partial" | "failed" | "no-data";
  answer: string;
  sources: NormalizedManagerSource[];
  recommended_action: NormalizedRecommendedAction | Record<string, never>;
  result_blocks: NormalizedResultBlock[];
  links: NormalizedLink[];
  conversation_id: string;
}

export interface NormalizeManagerContext {
  requestId?: string;
  sessionId?: string;
}

/**
 * Normalizes raw output from n8n SEO-00 SEO Manager into a unified structure:
 * - status
 * - answer
 * - sources[]
 * - recommended_action{}
 * - result_blocks[]
 * - links[]
 * - conversation_id
 */
export function normalizeManagerOutput(
  raw: Record<string, unknown> | null | undefined,
  context?: NormalizeManagerContext
): NormalizedManagerOutput {
  if (!raw || typeof raw !== "object") {
    return {
      status: "no-data",
      answer: "No output received from SEO Manager.",
      sources: [],
      recommended_action: {},
      result_blocks: [],
      links: [],
      conversation_id: context?.sessionId || context?.requestId || "",
    };
  }

  // 1. Status
  let status: NormalizedManagerOutput["status"] = "completed";
  if (raw.status === "failed" || raw.error) {
    status = "failed";
  } else if (raw.status === "analyzing" || raw.status === "running") {
    status = "analyzing";
  } else if (raw.status === "partial") {
    status = "partial";
  } else if (raw.status === "no-data") {
    status = "no-data";
  }

  // 2. Answer
  const answer =
    typeof raw.answer === "string" && raw.answer.trim().length > 0
      ? raw.answer.trim()
      : typeof raw.output === "string" && raw.output.trim().length > 0
      ? raw.output.trim()
      : typeof raw.message === "string"
      ? raw.message.trim()
      : "";

  // 3. Conversation ID
  const conversation_id =
    (typeof raw.conversation_id === "string" && raw.conversation_id) ||
    (typeof raw.session_id === "string" && raw.session_id) ||
    context?.sessionId ||
    context?.requestId ||
    "";

  // 4. Sources
  const sources: NormalizedManagerSource[] = [];
  const seenSourceNames = new Set<string>();

  // Extract freshness label if present
  let globalFreshness: string | undefined;
  if (typeof raw.freshness === "string") {
    globalFreshness = raw.freshness;
  } else if (raw.freshness && typeof raw.freshness === "object") {
    const freshnessObj = raw.freshness as Record<string, unknown>;
    const firstDate = Object.values(freshnessObj).find(
      (v) => typeof v === "string"
    ) as string | undefined;
    if (firstDate) {
      try {
        const d = new Date(firstDate);
        if (!isNaN(d.getTime())) {
          globalFreshness = `Current as of ${d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}`;
        }
      } catch {
        globalFreshness = firstDate;
      }
    }
  }

  // Add from source_mentions array
  if (Array.isArray(raw.source_mentions)) {
    for (const mention of raw.source_mentions) {
      if (typeof mention === "string" && mention.trim() && !seenSourceNames.has(mention.trim())) {
        seenSourceNames.add(mention.trim());
        sources.push({
          id: `src-${sources.length + 1}`,
          name: mention.trim(),
          freshness: globalFreshness || "Recent crawl signal",
          type: "fresh",
        });
      }
    }
  }

  // Add from raw.sources
  if (Array.isArray(raw.sources)) {
    for (const src of raw.sources) {
      if (typeof src === "string" && src.trim() && !seenSourceNames.has(src.trim())) {
        seenSourceNames.add(src.trim());
        sources.push({
          id: `src-${sources.length + 1}`,
          name: formatFriendlySourceName(src.trim()),
          freshness: globalFreshness || "Verified telemetry",
          type: "fresh",
        });
      } else if (typeof src === "object" && src !== null) {
        const srcObj = src as Record<string, unknown>;
        const name = typeof srcObj.name === "string" ? srcObj.name : "SEO Telemetry";
        if (!seenSourceNames.has(name)) {
          seenSourceNames.add(name);
          sources.push({
            id: typeof srcObj.id === "string" ? srcObj.id : `src-${sources.length + 1}`,
            name,
            freshness: typeof srcObj.freshness === "string" ? srcObj.freshness : globalFreshness,
            type:
              srcObj.type === "live" ||
              srcObj.type === "fresh" ||
              srcObj.type === "cached" ||
              srcObj.type === "historical"
                ? srcObj.type
                : "fresh",
          });
        }
      }
    }
  }

  // Add from evidence.sources
  const evidence = (raw.evidence && typeof raw.evidence === "object"
    ? raw.evidence
    : null) as Record<string, unknown> | null;

  if (evidence && Array.isArray(evidence.sources)) {
    for (const src of evidence.sources) {
      if (typeof src === "string" && src.trim()) {
        const friendlyName = formatFriendlySourceName(src.trim());
        if (!seenSourceNames.has(friendlyName)) {
          seenSourceNames.add(friendlyName);
          sources.push({
            id: `src-${sources.length + 1}`,
            name: friendlyName,
            freshness: globalFreshness || "Verified index",
            type: "fresh",
          });
        }
      }
    }
  }

  // 5. Recommended Action
  let recommended_action: NormalizedRecommendedAction | Record<string, never> = {};
  if (typeof raw.recommended_action === "string" && raw.recommended_action.trim().length > 0) {
    const text = raw.recommended_action.trim();
    const actionHref = inferActionHref(text);
    recommended_action = {
      id: `rec-${Date.now()}`,
      priority: "HIGH",
      title: extractActionTitle(text),
      description: text,
      related_entity: "Organic Search Optimization",
      action_href: actionHref,
    };
  } else if (
    typeof raw.recommended_action === "object" &&
    raw.recommended_action !== null &&
    !Array.isArray(raw.recommended_action)
  ) {
    const act = raw.recommended_action as Record<string, unknown>;
    const title =
      typeof act.title === "string" && act.title.trim()
        ? act.title.trim()
        : typeof act.description === "string"
        ? extractActionTitle(act.description)
        : "Recommended SEO Action";

    const description =
      typeof act.description === "string" ? act.description : title;

    recommended_action = {
      id: typeof act.id === "string" ? act.id : `rec-${Date.now()}`,
      priority:
        act.priority === "HIGH" || act.priority === "MEDIUM" || act.priority === "LOW"
          ? act.priority
          : "HIGH",
      title,
      description,
      related_entity:
        typeof act.related_entity === "string"
          ? act.related_entity
          : typeof act.relatedEntity === "string"
          ? act.relatedEntity
          : undefined,
      action_href:
        typeof act.action_href === "string"
          ? act.action_href
          : typeof act.actionHref === "string"
          ? act.actionHref
          : inferActionHref(description),
      impact: typeof act.impact === "string" ? act.impact : undefined,
    };
  }

  // 6. Result Blocks
  const result_blocks: NormalizedResultBlock[] = [];

  // Check if result_blocks already passed
  if (Array.isArray(raw.result_blocks)) {
    for (const b of raw.result_blocks) {
      if (typeof b === "object" && b !== null) {
        const bObj = b as Record<string, unknown>;
        result_blocks.push({
          type: typeof bObj.type === "string" ? bObj.type : "generic",
          title: typeof bObj.title === "string" ? bObj.title : undefined,
          data: (bObj.data && typeof bObj.data === "object" ? bObj.data : bObj) as Record<
            string,
            unknown
          >,
        });
      }
    }
  }

  // Extract from evidence.findings
  if (evidence && Array.isArray(evidence.findings)) {
    for (const finding of evidence.findings) {
      if (typeof finding === "object" && finding !== null) {
        const f = finding as Record<string, unknown>;
        result_blocks.push({
          type: "finding",
          title: typeof f.title === "string" ? f.title : "SEO Finding",
          data: {
            agent_type: f.agent_type,
            finding_type: f.finding_type,
            recommendation: f.recommendation,
            detected_at: f.detected_at,
          },
        });
      }
    }
  }

  // Extract from evidence.keyword_research or keyword_shortlist
  if (evidence && Array.isArray(evidence.keyword_shortlist) && evidence.keyword_shortlist.length > 0) {
    result_blocks.push({
      type: "keyword_shortlist",
      title: "Keyword Opportunities",
      data: {
        keywords: evidence.keyword_shortlist,
      },
    });
  }

  // Extract from evidence.rank or historical_rank_history
  if (evidence && evidence.rank && typeof evidence.rank === "object") {
    result_blocks.push({
      type: "rank_status",
      title: "Ranking Status",
      data: evidence.rank as Record<string, unknown>,
    });
  }

  // Extract from evidence.competitor or competitor_activity
  if (evidence && evidence.competitor_activity && typeof evidence.competitor_activity === "object") {
    result_blocks.push({
      type: "competitor_activity",
      title: "Competitor Movement",
      data: evidence.competitor_activity as Record<string, unknown>,
    });
  }

  // 7. Links
  const links: NormalizedLink[] = [];
  const seenHrefs = new Set<string>();

  const addLink = (label: string, href: string) => {
    if (!seenHrefs.has(href)) {
      seenHrefs.add(href);
      links.push({ label, href });
    }
  };

  // Add explicit links from raw if present
  if (Array.isArray(raw.links)) {
    for (const l of raw.links) {
      if (typeof l === "object" && l !== null) {
        const lObj = l as Record<string, unknown>;
        if (typeof lObj.label === "string" && typeof lObj.href === "string") {
          addLink(lObj.label, lObj.href);
        }
      }
    }
  }

  // Derive contextual navigation links
  if (result_blocks.some((b) => b.type === "finding" || b.data?.agent_type === "product_seo")) {
    addLink("View Products →", "/products");
  }
  if (result_blocks.some((b) => b.type === "keyword_shortlist" || evidence?.keyword)) {
    addLink("View Keywords →", "/keywords");
  }
  if (result_blocks.some((b) => b.type === "rank_status" || evidence?.rank)) {
    addLink("View Rankings →", "/rankings");
  }
  if (result_blocks.some((b) => b.type === "competitor_activity" || evidence?.competitor)) {
    addLink("View Competitors →", "/competitors");
  }
  if (raw.task_creation_offered) {
    addLink("Open Tasks →", "/tasks");
  }

  return {
    status,
    answer,
    sources,
    recommended_action,
    result_blocks,
    links,
    conversation_id,
  };
}

function formatFriendlySourceName(name: string): string {
  const map: Record<string, string> = {
    seo_findings: "Product SEO specialist",
    product_seo: "SEO-12 Product SEO",
    rank_checker: "SEO-11 Rank Checker",
    keyword_intelligence: "SEO-10 Keyword Intelligence",
    competitor_intelligence: "SEO-13 Competitor Intelligence",
    gsc: "Google Search Console",
    shopify: "Shopify Catalog Index",
  };
  return map[name.toLowerCase()] || name;
}

function inferActionHref(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("alt text") || lower.includes("product") || lower.includes("collection")) {
    return "/products";
  }
  if (lower.includes("keyword") || lower.includes("cluster") || lower.includes("search volume")) {
    return "/keywords";
  }
  if (lower.includes("rank") || lower.includes("serp") || lower.includes("position")) {
    return "/rankings";
  }
  if (lower.includes("competitor") || lower.includes("gap")) {
    return "/competitors";
  }
  return "/tasks";
}

function extractActionTitle(description: string): string {
  const firstSentence = description.split(/[.!?]\s/)[0]?.trim();
  if (firstSentence && firstSentence.length <= 80) {
    return firstSentence;
  }
  return description.length > 70 ? `${description.slice(0, 67)}...` : description;
}
