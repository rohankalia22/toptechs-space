import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import DeviceInfo from "@/components/tools/DeviceInfo";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("screen-resolution")!;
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
        ["Works on", "Any device with a browser"],
        ["Shows", "Resolution, pixel ratio, gamut, cores"],
        ["Updates", "Live on resize and rotate"],
        ["Export", "Copy the full report to your clipboard"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>Why two different resolutions are shown</h2>
          <p>
            Browsers report screen size in <strong>CSS pixels</strong>, a unit designed so that
            text stays a readable size on every device. Your panel&apos;s real pixel count is
            the CSS size multiplied by the <strong>device pixel ratio</strong>. A phone that
            reports 390 × 844 at a ratio of 3 has a physical 1170 × 2532 display — the number
            on the box.
          </p>
          <p>
            The same applies on desktop. A 4K monitor running at 150% Windows scaling reports
            2560 × 1440 CSS pixels with a ratio of 1.5, because the operating system is trading
            screen real estate for legibility. Neither number is wrong; they answer different
            questions.
          </p>
          <table>
            <thead>
              <tr>
                <th>Value</th>
                <th>What it answers</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Screen resolution (CSS px)</td>
                <td>How much layout space you have — what web designers target</td>
              </tr>
              <tr>
                <td>Physical resolution</td>
                <td>How many real pixels the panel has — what the spec sheet advertises</td>
              </tr>
              <tr>
                <td>Device pixel ratio</td>
                <td>How many real pixels are packed into one CSS pixel</td>
              </tr>
              <tr>
                <td>Browser viewport</td>
                <td>The visible page area, minus toolbars and scrollbars</td>
              </tr>
              <tr>
                <td>Usable screen area</td>
                <td>The screen minus the taskbar, dock or menu bar</td>
              </tr>
            </tbody>
          </table>

          <h2>Common resolutions, named</h2>
          <ul>
            <li>
              <strong>1366 × 768</strong> — the old budget-laptop standard. Cramped for
              modern work; avoid on a new machine.
            </li>
            <li>
              <strong>1920 × 1080 (Full HD, 1080p)</strong> — still the most common laptop and
              monitor resolution, and the right default for most people.
            </li>
            <li>
              <strong>2560 × 1440 (QHD, 1440p, &ldquo;2K&rdquo;)</strong> — the value sweet
              spot on a 27-inch monitor.
            </li>
            <li>
              <strong>3840 × 2160 (UHD, 4K)</strong> — four times the pixels of 1080p. Needs
              scaling on anything under about 32 inches.
            </li>
            <li>
              <strong>2880 × 1800 / 3024 × 1964</strong> — typical high-density laptop panels,
              which report far smaller CSS sizes because their pixel ratio is 2 or more.
            </li>
          </ul>

          <h2>What the other readings tell you</h2>
          <p>
            <strong>Colour gamut</strong> reports whether your display covers standard sRGB or
            the wider Display P3 range. P3 matters for photo and video work and for HDR content;
            on an sRGB panel, P3 material looks slightly muted. <strong>Colour depth</strong> of
            24-bit means 8 bits per channel, or about 16.7 million colours — standard.
          </p>
          <p>
            <strong>CPU threads</strong> is the number of parallel threads your processor
            exposes, which is usually twice the physical core count on Intel and AMD chips with
            simultaneous multithreading. <strong>Device memory</strong> is deliberately rounded
            down by browsers to a coarse figure to limit fingerprinting, so treat it as a floor
            rather than an exact amount of RAM.
          </p>
          <p>
            <strong>Max touch points</strong> is the quickest way to tell whether a device has a
            touch screen at all: zero means no digitiser. If it reports ten, confirm they all
            work with the{" "}
            <Link href="/tools/touch-screen-test">touch screen test</Link>.
          </p>

          <h2>Verifying a device against its listing</h2>
          <p>
            This page is a fast, objective cross-check when a second-hand listing&apos;s specs
            look generous. Physical resolution either matches the model or it does not, touch
            points confirm a claimed touch screen, and CPU thread count is a useful sanity check
            against a claimed processor — a chip advertised as an 8-core that reports 4 threads
            is not the chip in the listing.
          </p>
          <p>
            Two honest limits. Browsers withhold or round some values on purpose, so
            &ldquo;Not reported&rdquo; means your browser declined to answer rather than that the
            hardware is missing. And nothing here proves the <em>model</em> of a component —
            only its characteristics. Pair this with the{" "}
            <Link href="/tools/dead-pixel-test">dead pixel test</Link> and the{" "}
            <Link href="/tools/refresh-rate-test">refresh rate test</Link> for a complete
            picture of a display.
          </p>
          <p>
            Comparing against new prices before you negotiate? Our{" "}
            <Link href="/laptops/best-laptops-for-students-india-2026">
              best laptops for students in India
            </Link>{" "}
            guide lists current panel specs and prices, and{" "}
            <Link href="/how-to/how-to-cast-laptop-to-tv">casting a laptop to a TV</Link>{" "}
            explains what resolution actually reaches an external screen.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>What is my screen resolution?</h3>
          <p>
            It is shown at the top of this page, live. Use the <strong>physical resolution</strong>{" "}
            figure when comparing against a spec sheet or a marketing claim, and the{" "}
            <strong>CSS resolution</strong> when a designer or a support agent asks what
            resolution you are browsing at.
          </p>
          <h3>Why does my resolution look smaller than the one on the box?</h3>
          <p>
            Because of display scaling. Your operating system is enlarging everything so it stays
            readable on a high-density panel, and the browser reports the scaled size. Multiply by
            the device pixel ratio to get back to the panel&apos;s true pixel count.
          </p>
          <h3>Does the viewport size change when I resize the window?</h3>
          <p>
            Yes — every value here updates live. Resize the window or rotate your phone and watch
            the viewport and orientation rows change, while screen resolution and pixel ratio stay
            fixed to the hardware.
          </p>
          <h3>Is any of this information sent anywhere?</h3>
          <p>
            No. Everything is read by JavaScript in your browser and displayed on the page. Nothing
            is transmitted, logged or stored. The copy button puts the report on your clipboard so{" "}
            <em>you</em> can paste it into a support ticket if you choose to.
          </p>
        </>
      }
    >
      <DeviceInfo />
    </ToolLayout>
  );
}
