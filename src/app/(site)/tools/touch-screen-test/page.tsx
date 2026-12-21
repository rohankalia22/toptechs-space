import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import TouchScreenTest from "@/components/tools/TouchScreenTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("touch-screen-test")!;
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
        ["Works on", "Phones, tablets, touch laptops"],
        ["Zones", "192 separate touch areas"],
        ["Multi-touch", "Counts simultaneous fingers"],
        ["No app", "Runs in the browser, no install"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>How to test a touch screen</h2>
          <p>
            Press a finger on the grid and drag slowly, covering the box like you are
            colouring it in. Each square fills the first time it registers a touch. Work
            along the edges and into all four corners, because that is where digitisers fail
            first and where a drop most often breaks the connection.
          </p>
          <p>
            Go slowly. Dragging fast leaves gaps between the points your browser reports,
            which looks like a dead zone but isn&apos;t. A real dead zone stays empty even
            when you press directly on it and hold.
          </p>

          <h2>How do I check multi-touch?</h2>
          <p>
            Place several fingers on the grid at once. A numbered circle appears under each
            one and the counter shows how many the screen is tracking, with the maximum kept
            as your record. Most modern phones handle ten simultaneous touches; many budget
            phones and older tablets stop at five, and some cheap panels stop at two.
          </p>
          <p>
            If the count stops climbing well below five, or fingers already down jump
            position when you add another, the digitiser is either low-specification or
            faulty. Games and on-screen keyboards suffer most from this.
          </p>

          <h2>What causes dead touch zones?</h2>
          <p>
            A touch screen has a transparent grid of capacitive sensors bonded to the
            display. Dead zones appear when part of that grid loses contact with its
            controller, and the usual reasons are physical.
          </p>
          <table>
            <thead>
              <tr>
                <th>Symptom</th>
                <th>Likely cause</th>
                <th>Fixable?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A stripe of dead squares across the screen</td>
                <td>Damaged digitiser trace, usually after a drop</td>
                <td>No — needs a screen assembly replacement</td>
              </tr>
              <tr>
                <td>Dead patch near one edge or corner</td>
                <td>Loose flex cable or bond failure from a fall or pressure</td>
                <td>Sometimes, by a repair shop reseating the cable</td>
              </tr>
              <tr>
                <td>Touch works everywhere but is erratic</td>
                <td>Cheap or thick screen protector, or moisture on the glass</td>
                <td>Yes — remove the protector, dry the screen</td>
              </tr>
              <tr>
                <td>Phantom touches with no finger down</td>
                <td>Failing digitiser or a bad third-party charger injecting noise</td>
                <td>Try another charger first; often that&apos;s all it is</td>
              </tr>
              <tr>
                <td>Edges unresponsive only in some apps</td>
                <td>Palm-rejection or gesture zones, not a fault</td>
                <td>Nothing to fix — expected behaviour</td>
              </tr>
            </tbody>
          </table>

          <h2>Try this before assuming the screen is broken</h2>
          <ol>
            <li>
              Take the case and screen protector off and test again — a protector with a
              trapped air bubble is a genuinely common cause.
            </li>
            <li>Dry your fingers and the glass; capacitive screens misread moisture.</li>
            <li>
              Unplug the charger. A poor-quality charger can inject enough electrical noise
              to cause ghost touches.
            </li>
            <li>
              Restart the device. A hung touch driver produces a dead area that a reboot
              clears completely.
            </li>
            <li>Test in this browser and in one other app, to rule out a single misbehaving app.</li>
          </ol>

          <h2>Buying a second-hand phone? Test this first</h2>
          <p>
            Touch damage is the fault most often hidden in a used-phone sale, because it is
            invisible until you use the exact area that is dead — and a seller demonstrating
            the phone will naturally avoid it. Spend a minute covering all 192 zones before
            you pay. Then check the display itself with the{" "}
            <Link href="/tools/dead-pixel-test">dead pixel test</Link> and confirm the panel
            speed with the{" "}
            <Link href="/tools/refresh-rate-test">refresh rate test</Link>.
          </p>
          <p>
            If the screen fails, factor a replacement into your offer — on mid-range phones a
            screen assembly is often a third of the handset&apos;s used value, which usually
            makes buying a different unit the better call. Our{" "}
            <Link href="/phones/best-budget-phones">best budget phones</Link> and{" "}
            <Link href="/phones/best-phones-under-15000-india">
              best phones under ₹15,000
            </Link>{" "}
            guides give you a new-price baseline to negotiate against, and{" "}
            <Link href="/phones/best-foldable-phones">foldables</Link> need extra attention
            along the crease, where touch response degrades first.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Does this test work on a laptop?</h3>
          <p>
            Yes, on any laptop with a touch screen — and the grid also responds to a mouse or
            trackpad, so you can use it to check that a pointer tracks smoothly across the
            whole display. For a non-touch laptop, the{" "}
            <Link href="/tools/mouse-test">mouse test</Link> is the relevant one.
          </p>
          <h3>Why do the edges of my phone screen not respond?</h3>
          <p>
            Modern phones deliberately ignore parts of the extreme edge to stop your palm
            triggering taps while you hold the device, and curved-edge displays reserve more.
            That is palm rejection, not a fault. Judge a dead zone by whether the middle
            portion of a region responds.
          </p>
          <h3>How many fingers should my screen detect?</h3>
          <p>
            Ten is standard on current phones and tablets. Five is common on budget devices
            and older models, and is perfectly usable. Two suggests a very low-cost panel.
            Whatever the number, what matters is that already-placed fingers stay put when you
            add another.
          </p>
          <h3>Can a stylus be tested here too?</h3>
          <p>
            An active stylus reports as a pointer, so it will draw on the grid and reveal dead
            zones the same way. Pressure and tilt aren&apos;t shown, because browsers expose
            those inconsistently across devices.
          </p>
        </>
      }
    >
      <TouchScreenTest />
    </ToolLayout>
  );
}
