// Google Ads API — Keyword Planner (generateKeywordIdeas).
// Reads credentials from process.env (GOOGLE_ADS_*). The CLI loads them from
// the "Google keyword planner/.env" file before importing this module.
//
// ============================================================================
//  ⛔ STRICT RULE — KEYWORD RESEARCH ONLY. DO NOT MUTATE THE ADS ACCOUNT.  ⛔
//  These credentials point at a LIVE Google Ads account (real campaigns/money).
//  This module must ONLY ever perform READ-ONLY keyword lookups
//  (generateKeywordIdeas / volume / forecasts). NEVER add functions that
//  create, edit, pause, or delete campaigns, ad groups, ads, budgets, bids,
//  targeting, or ANY account setting. No :mutate endpoints. Ever.
//  If a task seems to need a write call — STOP and ask the user first.
// ============================================================================

// Google Ads deprecates ~3 versions a year and blocks old ones outright
// ("Version vNN is deprecated. Requests to this version will be blocked").
// If calls start failing with that message, bump this.
const API_VERSION = "v25";

// Common geo target constant IDs (https://developers.google.com/google-ads/api/reference/data/geotargets)
export const GEO = { india: "2356", us: "2840", uae: "2784", uk: "2826" };
// Language constant IDs
export const LANG = { english: "1000", hindi: "1023" };

export type KeywordIdea = {
  keyword: string;
  avgMonthlySearches: number;
  competition: "UNSPECIFIED" | "UNKNOWN" | "LOW" | "MEDIUM" | "HIGH" | string;
  competitionIndex: number; // 0-100
  lowBid: number; // top-of-page bid, account currency
  highBid: number;
};

function creds() {
  const c = {
    devToken: process.env.GOOGLE_ADS_DEVELOPER_TOKEN,
    clientId: process.env.GOOGLE_ADS_CLIENT_ID,
    clientSecret: process.env.GOOGLE_ADS_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_ADS_REFRESH_TOKEN,
    customerId: (process.env.GOOGLE_ADS_CUSTOMER_ID || "").replace(/-/g, ""),
  };
  const missing = Object.entries(c).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Error(`Missing Google Ads credentials: ${missing.join(", ")}`);
  return c;
}

export async function getAccessToken(): Promise<string> {
  const c = creds();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: c.clientId!,
      client_secret: c.clientSecret!,
      refresh_token: c.refreshToken!,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`OAuth failed: ${JSON.stringify(data)}`);
  return data.access_token as string;
}

export async function generateKeywordIdeas(
  seeds: string[],
  opts: { geo?: string; lang?: string } = {}
): Promise<KeywordIdea[]> {
  const c = creds();
  const accessToken = await getAccessToken();
  const geo = opts.geo || GEO.india;
  const lang = opts.lang || LANG.english;

  const res = await fetch(
    `https://googleads.googleapis.com/${API_VERSION}/customers/${c.customerId}:generateKeywordIdeas`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "developer-token": c.devToken!,
        "login-customer-id": c.customerId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: `languageConstants/${lang}`,
        geoTargetConstants: [`geoTargetConstants/${geo}`],
        keywordPlanNetwork: "GOOGLE_SEARCH",
        keywordSeed: { keywords: seeds },
      }),
    }
  );

  if (!res.ok) throw new Error(`Google Ads API ${res.status}: ${await res.text()}`);
  const data = await res.json();

  const micros = (v: string | undefined) => (v ? Math.round(Number(v) / 10000) / 100 : 0);
  const ideas: KeywordIdea[] = (data.results ?? []).map(
    (r: {
      text: string;
      keywordIdeaMetrics?: {
        avgMonthlySearches?: string;
        competition?: string;
        competitionIndex?: string;
        lowTopOfPageBidMicros?: string;
        highTopOfPageBidMicros?: string;
      };
    }) => ({
      keyword: r.text,
      avgMonthlySearches: Number(r.keywordIdeaMetrics?.avgMonthlySearches ?? 0),
      competition: r.keywordIdeaMetrics?.competition ?? "UNKNOWN",
      competitionIndex: Number(r.keywordIdeaMetrics?.competitionIndex ?? 0),
      lowBid: micros(r.keywordIdeaMetrics?.lowTopOfPageBidMicros),
      highBid: micros(r.keywordIdeaMetrics?.highTopOfPageBidMicros),
    })
  );

  return ideas.sort((a, b) => b.avgMonthlySearches - a.avgMonthlySearches);
}
