import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import MouseTest from "@/components/tools/MouseTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("mouse-test")!;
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
        ["Works on", "Any office or gaming mouse, trackpad or trackball"],
        ["Buttons", "Left, right, middle, plus two side buttons"],
        ["Detects", "Double-click chatter under 80 ms"],
        ["Also shows", "Wheel steps and clicks per second"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>How to test your mouse buttons and scroll wheel</h2>
          <p>
            Click inside the test box with every button: left, right, the wheel
            pressed down as a middle click, and the two side buttons if your mouse has them.
            Each mouse input lights up on the diagram as it registers. Then scroll the wheel both ways
            and watch the step counters climb.
          </p>
          <p>
            Right-click and middle-click are captured inside the box, so no context menu opens
            and middle-click won&apos;t trigger autoscroll or paste. Everything outside the box
            behaves normally.
          </p>
          <p>
            Click detection is per button. Each row counts its own presses, so a left and
            right click test is easy to read: one press should add one click. Hold a button
            down and its row reads <strong>held</strong> until you let go, which makes it a
            click and hold test too.
          </p>

          <h2>How do I know if my mouse is double-clicking on its own?</h2>
          <p>
            Watch the <strong>gap between clicks</strong> figure. A deliberate double-click
            leaves a gap of roughly 100–300 ms. A worn switch bounces electrically and fires a
            second press within a few milliseconds of the first, so any gap under{" "}
            <strong>80 ms</strong> that you did not intend is flagged as chatter. One flagged
            event is noise; a handful during normal single clicks means the switch is failing.
          </p>
          <p>
            This is the most common way a mouse dies. The symptoms are unmistakable once you
            know them: files open when you meant to select them, drags turn into duplicates,
            and text selection jumps to whole words. It is a mechanical failure inside the
            switch — a metal leaf that has lost tension — and it gets worse, never better.
          </p>
          <table>
            <thead>
              <tr>
                <th>Symptom in this test</th>
                <th>What it means</th>
                <th>Fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A button never registers</td>
                <td>Dead switch, or a broken internal ribbon</td>
                <td>Replace the mouse; switch swaps need soldering</td>
              </tr>
              <tr>
                <td>Chatter warnings on single clicks</td>
                <td>Worn switch bouncing</td>
                <td>Replace; some brands honour this under warranty</td>
              </tr>
              <tr>
                <td>Wheel counts up when you scroll down</td>
                <td>Failing rotary encoder</td>
                <td>Replace; cleaning rarely helps</td>
              </tr>
              <tr>
                <td>Wheel skips or counts nothing</td>
                <td>Dust in the encoder, or a worn wheel</td>
                <td>Compressed air first, then replace</td>
              </tr>
              <tr>
                <td>Side buttons do nothing</td>
                <td>Often software — they may need vendor drivers</td>
                <td>Install the maker&apos;s utility, then retest</td>
              </tr>
              <tr>
                <td>Cursor position jumps around</td>
                <td>Dirty sensor, or an unsuitable surface</td>
                <td>Clean the lens; use an opaque, matte mat</td>
              </tr>
            </tbody>
          </table>

          <h2>Try this before replacing the mouse</h2>
          <ol>
            <li>
              Try a different USB port, and on a desktop use a rear port directly on the
              motherboard rather than a hub or front panel.
            </li>
            <li>
              For a wireless mouse, change the battery. Nearly every &ldquo;my mouse is
              dying&rdquo; case with erratic clicks and stutter is a low battery.
            </li>
            <li>
              Test on another computer. If the fault follows the mouse it is hardware; if it
              doesn&apos;t, it is a driver or a USB problem.
            </li>
            <li>
              Blow compressed air into the wheel slot and around the button seams — grit under
              a switch mimics a dead button.
            </li>
            <li>
              Uninstall vendor software temporarily. Aggressive macro utilities can swallow
              button events entirely.
            </li>
          </ol>

          <h2>Why can&apos;t this test measure my mouse&apos;s DPI?</h2>
          <p>
            Because browsers only report how far the pointer moved in CSS pixels, after the
            operating system has applied its own pointer speed, acceleration and display
            scaling. There is no way to separate the sensor&apos;s true counts-per-inch from
            those layers, so any web page claiming to measure DPI is estimating. Read the DPI
            from your mouse&apos;s own utility instead.
          </p>
          <p>
            The same limit applies to polling rate. What this test <em>can</em> tell you
            reliably is whether every button and the wheel work, and whether the switches
            chatter — which is what actually fails.
          </p>

          <h2>Testing a laptop trackpad or touchpad</h2>
          <p>
            A trackpad reports as a mouse, so tap and click inside the box to check its left
            and right zones, and two-finger scroll to exercise the wheel counters. What
            won&apos;t appear here are gestures — pinch, three-finger swipe and similar are
            handled by the operating system and never reach the page. For the rest of a
            laptop&apos;s inputs, run the{" "}
            <Link href="/tools/keyboard-tester">keyboard tester</Link>, and if the screen is
            touch-capable, the{" "}
            <Link href="/tools/touch-screen-test">touch screen test</Link>.
          </p>
          <p>
            Replacing a mouse for a desk setup? Pair it well — our guide to the{" "}
            <Link href="/gadgets/best-mechanical-keyboards-for-typing">
              best mechanical keyboards for typing
            </Link>{" "}
            covers the other half of the desk, and the{" "}
            <Link href="/laptops/best-gaming-laptops">best gaming laptops</Link> guide notes
            which models have trackpads worth using.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Do I need mouse button test software?</h3>
          <p>
            No. This online mouse tester runs in your browser, so there is no program to
            download, and it doesn&apos;t upload anything. It checks every button, the scroll wheel and
            double-click chatter. You only need your mouse maker&apos;s own utility for what a
            web page cannot read, such as the DPI setting or side-button drivers.
          </p>
          <h3>How do I check if my mouse is working properly?</h3>
          <p>
            Click every button inside the test box, scroll the wheel both ways, then make a
            run of normal single clicks. A working mouse lights up each button, counts wheel
            steps in the direction you scroll and doesn&apos;t raise a double-click warning.
            Any other result matches a row in the symptom table above.
          </p>
          <h3>How do I test the side buttons and middle click?</h3>
          <p>
            Press each side button inside the box. This mouse button tester lists them as Back
            and Forward, often called mouse buttons 4 and 5, and lights each one up on the
            diagram. For a middle click test, press the wheel down until the Middle row
            counts it.
          </p>
          <h3>Why does my side button navigate back instead of registering?</h3>
          <p>
            Browsers map the side buttons to back and forward at a level the page cannot always
            override. This test asks the browser to suppress that inside the box, which works
            in Chrome and Edge but not everywhere. If the page navigates away, your side buttons
            work — that navigation <em>is</em> the proof.
          </p>
          <h3>Is a high clicks-per-second number good?</h3>
          <p>
            It measures you, not the mouse. Clicks per second is a reflex and technique figure
            that click-speed games popularised; a healthy mouse will register whatever you can
            produce. Use it to confirm rapid clicks aren&apos;t being dropped.
          </p>
          <h3>My gaming mouse works here but not in a game. Why?</h3>
          <p>
            Games often read input through raw device APIs rather than the standard pointer
            events a browser sees, so vendor drivers, polling-rate settings and USB power
            management can affect a game while leaving a browser unaffected. A pass here means
            the hardware is sound.
          </p>
          <h3>Can I test a trackball or a graphics tablet?</h3>
          <p>
            Yes. Both present as pointing devices, so buttons and movement register normally. A
            pen tablet will also draw on the{" "}
            <Link href="/tools/touch-screen-test">touch screen test</Link> grid, which is a
            quicker way to check its whole active area.
          </p>
        </>
      }
    >
      <MouseTest />
    </ToolLayout>
  );
}
