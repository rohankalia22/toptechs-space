import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import RefreshRateTest from "@/components/tools/RefreshRateTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("refresh-rate-test")!;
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
        ["Works on", "Monitors, laptops, phones, tablets"],
        ["Method", "Counts real animation frames for 3 seconds"],
        ["Reports", "Hz, frame time, late frames"],
        ["Caveat", "Keep the tab in the foreground"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>How this refresh rate test works</h2>
          <p>
            The test asks the browser to run a callback before every screen repaint and
            measures the gap between them for three seconds. The median gap converted to
            hertz is your refresh rate: a 16.7 ms gap is 60 Hz, 8.3 ms is 120 Hz, and 6.9 ms
            is 144 Hz. Using the median rather than an average keeps one stalled frame from
            skewing the result.
          </p>
          <p>
            Keep this tab in the foreground while it measures. Browsers throttle background
            tabs to roughly one frame per second to save battery, which would report your
            expensive gaming monitor as a 1 Hz panel. The test detects that and tells you to
            run it again.
          </p>

          <h2>Why does my 120Hz screen show 60Hz?</h2>
          <p>
            Almost always a setting rather than a fault. High-refresh screens frequently ship
            with the higher mode switched off, or drop to 60 Hz on battery power, in a power-
            saving mode, or when driven through a cable or port that lacks the bandwidth.
            Check these in order.
          </p>
          <ul>
            <li>
              <strong>Windows:</strong> Settings → System → Display → Advanced display, then
              pick the highest rate in &ldquo;Choose a refresh rate&rdquo;.
            </li>
            <li>
              <strong>macOS:</strong> System Settings → Displays, and set Refresh Rate away
              from a fixed 60 Hz.
            </li>
            <li>
              <strong>Android:</strong> Settings → Display → Motion smoothness or Refresh
              rate, and choose the high setting.
            </li>
            <li>
              <strong>Battery saver:</strong> nearly every laptop and phone caps refresh rate
              when saving power. Plug in and retest.
            </li>
            <li>
              <strong>Cable and port:</strong> 1440p or 4K at 144 Hz needs DisplayPort or
              HDMI 2.1. An old HDMI cable will silently limit you to 60 Hz.
            </li>
            <li>
              <strong>Adaptive rate:</strong> phones with LTPO panels drop to 10–60 Hz on
              static content by design, so a still page can legitimately measure low.
            </li>
          </ul>

          <h2>What refresh rate do you actually need?</h2>
          <table>
            <thead>
              <tr>
                <th>Rate</th>
                <th>Frame every</th>
                <th>Where it shows up</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>60 Hz</td>
                <td>16.7 ms</td>
                <td>Standard for office laptops and budget phones; fine for everything but fast games</td>
              </tr>
              <tr>
                <td>90 Hz</td>
                <td>11.1 ms</td>
                <td>Common on mid-range phones; scrolling feels noticeably smoother</td>
              </tr>
              <tr>
                <td>120 Hz</td>
                <td>8.3 ms</td>
                <td>Flagship phones, gaming laptops, consoles; the biggest single jump in perceived smoothness</td>
              </tr>
              <tr>
                <td>144 Hz</td>
                <td>6.9 ms</td>
                <td>The gaming-monitor standard, and the sweet spot for value</td>
              </tr>
              <tr>
                <td>240 Hz+</td>
                <td>4.2 ms or less</td>
                <td>Competitive shooters only; diminishing returns for everyone else</td>
              </tr>
            </tbody>
          </table>
          <p>
            The step from 60 Hz to 120 Hz is dramatic and obvious to almost everyone. The step
            from 144 Hz to 240 Hz is subtle and mostly matters if you play competitively. If
            you are choosing a machine, our{" "}
            <Link href="/laptops/best-gaming-laptops">best gaming laptops</Link> guide lists
            the panel rate for every pick, and{" "}
            <Link href="/phones/best-budget-phones">best budget phones</Link> flags which
            budget models now include a 90 Hz or 120 Hz screen.
          </p>

          <h2>Refresh rate is not frame rate</h2>
          <p>
            Refresh rate is how many times per second your <em>screen</em> can redraw, fixed by
            the hardware. Frame rate is how many frames per second your <em>software</em>
            produces, and it varies constantly. A 144 Hz monitor showing a game running at 60
            fps displays 60 new images a second — the extra capacity sits idle.
          </p>
          <p>
            That is what this test measures, strictly speaking: the rate at which your browser
            is presenting frames, which on a healthy idle system equals the display&apos;s
            refresh rate. If the &ldquo;late frames&rdquo; count is high, something on the
            machine is competing for the GPU and the reading will land below your panel&apos;s
            true capability.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Is this refresh rate test accurate?</h3>
          <p>
            It is accurate to within a few percent on an idle system in a foreground tab, which
            is enough to tell 60 Hz from 90, 120 or 144. It cannot exceed what the browser
            reports, so a handful of browsers that cap animation callbacks will read low —
            running it twice and comparing is the quickest sanity check.
          </p>
          <h3>Why does my reading fluctuate between runs?</h3>
          <p>
            Variable refresh rate technologies — FreeSync, G-Sync and phone LTPO panels —
            deliberately change the refresh rate moment to moment based on content. Background
            downloads, other tabs and thermal throttling also shift the result. A range of a
            few hertz between runs is normal.
          </p>
          <h3>Can I test a phone&apos;s refresh rate this way?</h3>
          <p>
            Yes, though adaptive panels complicate it. A phone that idles at 60 Hz on static
            content may only reach 120 Hz while something is animating, so scroll gently during
            the measurement and take the higher of several runs as the panel&apos;s capability.
          </p>
          <h3>What is a good frame time range?</h3>
          <p>
            Consistency matters more than the number. On a 60 Hz screen expect a tight cluster
            around 16.7 ms; wide swings between, say, 8 ms and 40 ms mean uneven pacing, which
            is perceived as stutter even when the average rate looks correct.
          </p>
        </>
      }
    >
      <RefreshRateTest />
    </ToolLayout>
  );
}
