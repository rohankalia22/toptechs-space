/**
 * AdSense-ready ad slot.
 *
 * Before AdSense approval this renders nothing in production and a subtle
 * placeholder in development. After approval, set these in .env:
 *   NEXT_PUBLIC_ADSENSE_CLIENT="ca-pub-XXXXXXXXXXXXXXXX"
 * and pass each unit's slot id via the `slot` prop.
 */
export default function AdSlot({ slot = "auto" }: { slot?: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  if (!client) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div className="my-8 flex h-24 items-center justify-center rounded-xl border border-dashed border-line text-xs uppercase tracking-widest text-ink-dim">
        Ad slot ({slot}) — activates when AdSense is configured
      </div>
    );
  }

  return (
    <div className="my-8">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <script
        dangerouslySetInnerHTML={{
          __html: "(adsbygoogle = window.adsbygoogle || []).push({});",
        }}
      />
    </div>
  );
}
