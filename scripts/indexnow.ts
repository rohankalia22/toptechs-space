// Push the sitemap's URLs to IndexNow.
//
//   npx tsx scripts/indexnow.ts            # dry run, lists what would be sent
//   npx tsx scripts/indexnow.ts --submit
//
// IndexNow is the instant-notification protocol used by Bing, Yandex, Seznam
// and Naver — one POST tells all of them a URL exists. Google does NOT consume
// it, so this complements Search Console rather than replacing it.
//
// It matters here because ChatGPT's browsing leans on Bing's index, and this
// site currently has zero pages there. The verification key was already
// published at /<key>.txt but nothing ever called the API.
const KEY = "91e6c1eb17c4a40c0c003d38493343c8";
const HOST = "www.toptechs.space";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

async function sitemapUrls(): Promise<string[]> {
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap returned ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  const submit = process.argv.includes("--submit");

  // The key has to be fetchable or the whole submission is rejected.
  const keyRes = await fetch(KEY_LOCATION);
  const keyBody = (await keyRes.text()).trim();
  console.log(`key file: ${keyRes.status} ${keyBody === KEY ? "(matches)" : `(MISMATCH: "${keyBody}")`}`);
  if (keyRes.status !== 200 || keyBody !== KEY) {
    console.error("refusing to submit: the key file must return 200 and contain exactly the key");
    process.exit(1);
  }

  const urls = await sitemapUrls();
  console.log(`sitemap: ${urls.length} URLs`);
  if (!submit) {
    urls.slice(0, 8).forEach((u) => console.log(`  ${u}`));
    if (urls.length > 8) console.log(`  … and ${urls.length - 8} more`);
    console.log("\ndry run — pass --submit to send");
    return;
  }

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
  });
  const body = await res.text();
  // 200 = accepted, 202 = accepted but key still being validated. Both are fine.
  console.log(`\nIndexNow responded ${res.status} ${res.statusText}${body ? ` — ${body.slice(0, 200)}` : ""}`);
  if (res.status === 200 || res.status === 202) {
    console.log(`submitted ${urls.length} URLs to Bing, Yandex, Seznam and Naver.`);
  } else {
    console.error("submission was not accepted; nothing was indexed.");
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
