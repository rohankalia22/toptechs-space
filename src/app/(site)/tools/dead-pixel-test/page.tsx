import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import DeadPixelTest from "@/components/tools/DeadPixelTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("dead-pixel-test")!;
const url = `${siteUrl}${toolPath(tool.slug)}`;

export const metadata: Metadata = {
  title: tool.title,
  description: tool.description,
  alternates: { canonical: url },
  openGraph: { title: tool.title, description: tool.description, url, type: "website" },
};

export default function Page() {
  return (
    <ToolLayout
      tool={tool}
      aside={[
        ["Works on", "Laptop, monitor, phone, tablet, TV"],
        ["Colours", "9 solid full-screen fills"],
        ["Controls", "Tap, arrow keys, Esc to exit"],
        ["Uploads", "Nothing — all client-side"],
        ["Best used", "Within your return window"],
      ]}
      guide={
        <>
          <h2>How to run a dead pixel test</h2>
          <p>
            Clean the screen first with a dry microfibre cloth, turn the brightness up,
            and dim the room — a speck of dust in a bright room is the single most common
            false positive. Then start the full-screen test and step through each colour,
            scanning the whole panel including the corners and the very edges.
          </p>
          <ol>
            <li>Press <strong>Start full-screen test</strong> and allow full screen.</li>
            <li>
              On <strong>black</strong>, look for dots that glow. On <strong>white</strong>,
              look for dots that stay dark.
            </li>
            <li>
              Step through <strong>red, green and blue</strong> — these isolate the three
              subpixels inside each pixel, so a dot that fails on green only has one dead
              subpixel.
            </li>
            <li>
              Finish on <strong>grey</strong>, which is where uneven backlighting, clouding
              and IPS glow show up most clearly.
            </li>
            <li>Press Esc when you&apos;re done.</li>
          </ol>

          <h2>Dead pixel vs stuck pixel: what&apos;s the difference?</h2>
          <p>
            A <strong>dead pixel</strong> receives no power and stays black on every
            colour, including a white screen. A <strong>stuck pixel</strong> is still
            powered but frozen on one colour, so it shows as a bright red, green, blue or
            white dot — most obvious against a black screen. Stuck pixels sometimes
            recover; dead pixels almost never do.
          </p>
          <table>
            <thead>
              <tr>
                <th>Fault</th>
                <th>How it looks</th>
                <th>Can it be fixed?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dead pixel</td>
                <td>Always black, clearest on a white screen</td>
                <td>No — the transistor has failed</td>
              </tr>
              <tr>
                <td>Stuck pixel</td>
                <td>Always one bright colour, clearest on black</td>
                <td>Sometimes, on its own over days of use</td>
              </tr>
              <tr>
                <td>Hot / bright pixel</td>
                <td>Pure white dot on a black screen</td>
                <td>Rarely</td>
              </tr>
              <tr>
                <td>Dust or grease</td>
                <td>Moves or smears when wiped, fuzzy edges</td>
                <td>Yes — clean the screen</td>
              </tr>
              <tr>
                <td>Backlight clouding</td>
                <td>Soft grey patches on a black screen, no sharp edge</td>
                <td>No, but it&apos;s normal in small amounts on IPS</td>
              </tr>
            </tbody>
          </table>

          <h2>How many dead pixels are acceptable?</h2>
          <p>
            Most manufacturers will not replace a panel for one or two dead subpixels.
            Warranty policies are written around ISO 9241-307 pixel fault classes, and
            mainstream consumer displays are typically sold to Class II, which tolerates a
            small number of faults per million pixels. A single bright dot near the centre
            is treated differently from one in a corner.
          </p>
          <p>
            The practical rule: if you find a fault on a device you have <em>just</em>{" "}
            bought, raise it immediately. A retailer&apos;s replacement window is far more
            generous than the manufacturer&apos;s pixel policy, and that window closes
            fast. This is why testing a new laptop, phone or monitor on day one matters
            more than knowing the exact ISO class.
          </p>

          <h2>Can a dead pixel be fixed?</h2>
          <p>
            A genuinely dead pixel cannot be repaired outside a panel replacement. A stuck
            pixel occasionally unsticks by itself with normal use over a few days. The
            flashing-colour &ldquo;pixel fixer&rdquo; videos and gentle-pressure tricks
            work rarely, and pressing on an LCD risks spreading the damage — we&apos;ve
            deliberately left a rapid flashing mode out of this tool, because it carries a
            real seizure risk for photosensitive users and almost never helps.
          </p>

          <h2>Checking a second-hand laptop or phone</h2>
          <p>
            Run this test before you pay. On a used device, also check the black screen for
            faint retained images — on an OLED phone or laptop, a keyboard, status bar or
            logo still faintly visible on a solid colour is burn-in, which is permanent and
            gets worse. Then confirm the rest of the hardware with the{" "}
            <Link href="/tools/touch-screen-test">touch screen test</Link> and the{" "}
            <Link href="/tools/refresh-rate-test">refresh rate test</Link>.
          </p>
          <p>
            Shopping rather than checking? Our guides to the{" "}
            <Link href="/laptops/best-gaming-laptops">best gaming laptops</Link> and the{" "}
            <Link href="/laptops/best-laptops-for-students-india-2026">
              best laptops for students in India
            </Link>{" "}
            note panel quality for each pick, and{" "}
            <Link href="/phones/best-foldable-phones">foldable phones</Link> deserve extra
            attention along the crease.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Is this dead pixel test accurate?</h3>
          <p>
            Yes, because it doesn&apos;t measure anything — it simply fills your screen
            with pure, uncompressed colours so your own eyes can do the work. That is
            exactly how service centres check panels. The only accuracy risk is a dirty
            screen or low brightness, so fix both before you start.
          </p>
          <h3>Does it work on a phone or TV?</h3>
          <p>
            It works on anything with a browser. On a phone, rotate to landscape and
            disable auto-brightness first. On a TV, open the page in the built-in browser
            or cast the tab from a laptop — see our guide on{" "}
            <Link href="/how-to/how-to-cast-laptop-to-tv">casting a laptop to a TV</Link>.
          </p>
          <h3>Why does my black screen look grey and patchy?</h3>
          <p>
            That is backlight bleed or IPS glow, not a pixel fault. LCD panels are lit from
            behind, so some light always escapes where it shouldn&apos;t, and it is most
            visible in a dark room on a black screen. Small amounts are normal; large bright
            patches at the edges are a legitimate warranty complaint.
          </p>
          <h3>My screen has a permanent faint shadow. Is that a dead pixel?</h3>
          <p>
            No — that is image retention or burn-in, and it affects OLED panels rather than
            individual pixels. Temporary retention fades within minutes of showing other
            content. If a shadow survives this colour cycle, it is permanent burn-in.
          </p>
        </>
      }
    >
      <DeadPixelTest />
    </ToolLayout>
  );
}
