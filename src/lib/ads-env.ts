import { existsSync, readFileSync } from "fs";
import path from "path";

/**
 * Google Ads credentials can live in ONE shared .env file (set GOOGLE_ADS_ENV_PATH),
 * which is where `get-refresh-token.py` writes a new token. Earlier this repo
 * kept its own copy of that .env; the copy went stale within a week and every
 * keyword run failed with `invalid_grant` while the original still worked.
 *
 * Reading the original directly means refreshing the token there fixes it
 * everywhere, with nothing to keep in sync.
 */
const SOURCES = [
  process.env.GOOGLE_ADS_ENV_PATH,
  path.join(process.cwd(), "Google keyword planner", ".env"),
].filter(Boolean) as string[];

export function loadAdsEnv(): { loaded: string | null } {
  // Anything already exported wins, so CI or a shell can still override.
  if (process.env.GOOGLE_ADS_REFRESH_TOKEN) return { loaded: "process.env" };

  for (const file of SOURCES) {
    if (!existsSync(file)) continue;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const i = line.indexOf("=");
      if (i < 0 || line.trim().startsWith("#")) continue;
      const k = line.slice(0, i).trim();
      let v = line.slice(i + 1).trim();
      if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
      if (k.startsWith("GOOGLE_ADS") && process.env[k] === undefined) process.env[k] = v;
    }
    return { loaded: file };
  }
  return { loaded: null };
}
