// Audience snapshot shown on /write-for-us. Real figures only, copied by hand from
// Google Search Console and Google Analytics 4 (property p547817622). Update the
// numbers and both date ranges together, roughly once a month; never round up.

export const SEARCH_STATS = {
  source: "Google Search Console",
  range: "8 Aug to 7 Nov 2026",
  impressions: 46068,
  clicks: 129,
  avgPosition: 40.7,
  last28: { impressions: 28500, clicks: 95, avgPosition: 31.2 },
  indiaShare: 0.515, // 23,743 of 46,068 impressions came from India
  // Impressions per week, week starting on the date shown (13 full weeks).
  weekly: [
    { from: "8 Aug", impressions: 834 },
    { from: "15 Aug", impressions: 2379 },
    { from: "22 Aug", impressions: 2850 },
    { from: "29 Aug", impressions: 1862 },
    { from: "5 Sep", impressions: 851 },
    { from: "12 Sep", impressions: 778 },
    { from: "19 Sep", impressions: 1005 },
    { from: "26 Sep", impressions: 2326 },
    { from: "3 Oct", impressions: 3980 },
    { from: "10 Oct", impressions: 4777 },
    { from: "17 Oct", impressions: 4939 },
    { from: "24 Oct", impressions: 8669 },
    { from: "31 Oct", impressions: 9544 },
  ],
};

export const AUDIENCE_STATS = {
  source: "Google Analytics 4",
  range: "12 Aug to 9 Nov 2026",
  sessions: 1306,
  newUsers: 1100,
  // Where each reader's FIRST visit came from (GA4 "First user source"). A
  // reader who later clicks our "Summarize with ChatGPT" button and comes back
  // still counts under their first source, so this column can't be inflated by it.
  firstVisitSources: [
    { name: "Direct and bookmarks", users: 629, ai: false },
    { name: "ChatGPT", users: 309, ai: true },
    { name: "Google Search", users: 138, ai: false },
    { name: "Perplexity", users: 13, ai: true },
    { name: "Bing", users: 8, ai: false },
    { name: "Copilot and Gemini", users: 4, ai: true },
    { name: "Other sites", users: 6, ai: false },
  ],
  totalUsers: 1107,
  chatgptSessions: 390, // all sessions referred by chatgpt.com in the range
};
