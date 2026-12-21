import DeviceLabExplorer, { type LabTest } from "@/components/DeviceLabExplorer";
import { LIVE_COUNT_WORD, LIVE_TOOLS, toolPath } from "@/lib/tools";

// Homepage wording for each test: the chip label, the callout title, and one
// plain sentence on what the test tells you. Written for a visitor who has
// never heard of a "dead pixel test"; the tool pages carry the detail.
const PLAIN: Record<string, Pick<LabTest, "label" | "title" | "line">> = {
  "keyboard-tester": { label: "Keyboard", title: "Keyboard test", line: "Press every key to find any that are dead or stuck." },
  "mouse-test": { label: "Mouse", title: "Mouse test", line: "Click each button and scroll the wheel to catch a mouse that double-clicks on its own." },
  "touch-screen-test": { label: "Touch screen", title: "Touch screen test", line: "Drag a finger across the screen to find spots that don't respond." },
  "gamepad-tester": { label: "Game controller", title: "Controller test", line: "Check every button and both sticks on a PS5, Xbox or PC controller, and catch a stick that moves on its own." },
  "dead-pixel-test": { label: "Dead pixels", title: "Dead pixel test", line: "Fill the screen with solid colours to find dots that stay black or the wrong colour." },
  "refresh-rate-test": { label: "Refresh rate", title: "Refresh rate test", line: "See if a 90, 120 or 144Hz screen really updates that many times a second." },
  "screen-resolution": { label: "Resolution", title: "Screen resolution check", line: "See how many pixels your screen really has, and the other details your device reports." },
  "mic-test": { label: "Microphone", title: "Microphone test", line: "Speak and watch the level move, then record a clip and play it back." },
  "speaker-test": { label: "Speakers", title: "Speaker test", line: "Play sound on the left and right speakers to check that both work." },
  "webcam-test": { label: "Webcam", title: "Webcam test", line: "See your camera live, and how sharp and smooth its video really is." },
};

/**
 * Homepage band for the Device Lab (/tools): "is something not working?",
 * answered with a drawing whose parts open their free tests.
 *
 * It sits between "Also new" and "The Latest", below the first screen, so it
 * can never be the LCP element. The heading, copy and every test link are
 * server-rendered; only the drawing's pointing and tour run on the client.
 */
export default function DeviceLab() {
  const tests: Record<string, LabTest> = {};
  for (const t of LIVE_TOOLS) {
    const plain = PLAIN[t.slug];
    if (plain) tests[t.slug] = { ...plain, href: toolPath(t.slug), paths: t.paths };
  }

  return (
    <section className="lab reveal" aria-labelledby="lab-title">
      <div className="lab-band">
        <DeviceLabExplorer
          tests={tests}
          allHref="/tools"
          allLabel={`See all ${LIVE_COUNT_WORD} tests`}
          head={
            <>
              <p className="lab-kicker">Free device tests</p>
              <h2 id="lab-title" data-vf>
                Is something on your laptop or phone <em>not working?</em>
              </h2>
              <p className="lab-intro">
                Find out with a free test that runs right in your browser. Choose the part in the
                picture, or pick a test from the list. There&apos;s nothing to install and no
                sign-up. Nothing you type, say or film leaves your device.
              </p>
            </>
          }
        />
      </div>
    </section>
  );
}
