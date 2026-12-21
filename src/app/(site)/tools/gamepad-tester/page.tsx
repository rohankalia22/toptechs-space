import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import GamepadTester from "@/components/tools/GamepadTester";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("gamepad-tester")!;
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
        ["Works with", "PS5, PS4, Xbox, Switch Pro, PC pads"],
        ["Connection", "USB cable or Bluetooth"],
        ["Tests", "Buttons, sticks, analog triggers, rumble"],
        ["Measures", "Stick drift at rest, over 3 seconds"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>How to test a controller in your browser</h2>
          <p>
            Connect the controller by USB cable or Bluetooth, then{" "}
            <strong>press any button on the controller itself</strong>. Browsers hide
            gamepads until you press something — it stops sites fingerprinting your hardware
            silently — so nothing appears on screen until that first press. After that,
            every input shows live.
          </p>
          <ol>
            <li>Press each face button, bumper and D-pad direction once. Confirmed buttons stay highlighted.</li>
            <li>Squeeze <strong>L2 and R2</strong> slowly and watch the analog bars — a good trigger sweeps smoothly from 0.00 to 1.00.</li>
            <li>Push both sticks to their edges in a full circle. The dot should reach the rim in every direction.</li>
            <li>Click both sticks in (L3 and R3), then press the PS or Guide button.</li>
            <li>Let go of the sticks and run the <strong>stick drift test</strong>.</li>
            <li>Press <strong>Test vibration</strong> to confirm both rumble motors fire.</li>
          </ol>

          <h2>How to test for stick drift</h2>
          <p>
            Stick drift is a controller reporting stick movement when nothing is touching it.
            Put the controller flat on a table, take your thumbs off, and run the drift test —
            it samples both sticks for three seconds and reports the worst deflection it saw.
            A healthy stick reads under about 0.02.
          </p>
          <table>
            <thead>
              <tr>
                <th>Reading at rest</th>
                <th>What it means</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0.000 – 0.020</td>
                <td>Clean. The stick returns properly to centre.</td>
              </tr>
              <tr>
                <td>0.020 – 0.080</td>
                <td>Slight offset. Normal — games ignore this via their deadzone.</td>
              </tr>
              <tr>
                <td>Above 0.080</td>
                <td>Real drift. Expect the camera to creep or your character to walk unprompted.</td>
              </tr>
            </tbody>
          </table>
          <p>
            The <strong>resting centre</strong> figure matters as much as the peak. If a stick
            consistently sits at, say, −0.15 on X, it is not noise — the potentiometer&apos;s
            neutral point has physically shifted, which is the classic wear failure on
            DualSense and Xbox controllers alike.
          </p>

          <h2>How do I fix PS5 controller stick drift?</h2>
          <p>
            Try the free fixes before spending anything, in this order. They resolve a
            surprising share of cases, because contamination and firmware are more common than
            worn hardware.
          </p>
          <ul>
            <li>
              <strong>Clean around the stick base.</strong> Compressed air first, then a cotton
              bud very lightly dampened with isopropyl alcohol, rotating the stick as you go.
              Dust inside the housing is the single most common cause.
            </li>
            <li>
              <strong>Reset the controller.</strong> On a DualSense there is a small reset hole
              on the back near the Sony logo — hold the button inside it for five seconds with
              a paperclip, then re-pair.
            </li>
            <li>
              <strong>Update the firmware.</strong> Both Sony and Microsoft ship controller
              firmware updates that recalibrate deadzones.
            </li>
            <li>
              <strong>Recalibrate on PC.</strong> Windows has a calibration wizard under
              Control Panel → Devices and Printers → right-click the controller → Game
              controller settings → Properties.
            </li>
            <li>
              <strong>Then consider hardware.</strong> If drift persists, the potentiometer
              module is worn. Replacement modules are inexpensive but require soldering;
              Sony&apos;s own warranty has covered drift in some regions, so check yours before
              opening it.
            </li>
          </ul>
          <p>
            Re-run the drift test after each step. It gives you a number rather than a feeling,
            so you can tell whether cleaning actually helped.
          </p>

          <h2>Why isn&apos;t my controller detected?</h2>
          <p>
            Nine times out of ten it is the first-press rule above rather than a fault. If
            pressing buttons still shows nothing, work through these.
          </p>
          <ul>
            <li>
              <strong>Press a button on the pad, not the keyboard.</strong> Only input from the
              controller itself unlocks it.
            </li>
            <li>
              <strong>Try a USB cable.</strong> This rules out Bluetooth pairing entirely, and
              confirms the cable is a data cable, not charge-only.
            </li>
            <li>
              <strong>PS5 pads over Bluetooth</strong> must be paired in pairing mode — hold
              Create and the PS button together until the light bar flashes.
            </li>
            <li>
              <strong>Close Steam.</strong> Steam Input can capture a controller exclusively and
              hide it from the browser. Quit it fully, then reload.
            </li>
            <li>
              <strong>Switch Pro and other pads</strong> sometimes report a non-standard
              mapping. Buttons still register, but the labels below may not match the physical
              layout — check the reported mapping line at the bottom of the test.
            </li>
          </ul>

          <h2>Buying a used controller? Test it first</h2>
          <p>
            A used DualSense or Xbox pad is one of the riskiest small purchases in gaming,
            because drift is invisible in a shop demo and is the exact fault sellers omit. Run
            the drift test and sweep both triggers before you pay — worn analog triggers that
            jump from 0.00 to 1.00 without the values in between are almost as common as drift.
          </p>
          <p>
            Testing the rest of the setup too? Our{" "}
            <Link href="/tools/keyboard-tester">keyboard tester</Link> and{" "}
            <Link href="/tools/mouse-test">mouse test</Link> cover PC inputs, the{" "}
            <Link href="/tools/refresh-rate-test">refresh rate test</Link> confirms your screen
            is running at its rated Hz, and our guide to the{" "}
            <Link href="/laptops/best-gaming-laptops">best gaming laptops</Link> lists the panel
            speed for every pick. For headsets, see the{" "}
            <Link href="/gadgets/best-headphones">best headphones</Link> guide and the{" "}
            <Link href="/tools/mic-test">microphone test</Link> for party chat.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Does this gamepad tester work with a PS5 DualSense?</h3>
          <p>
            Yes, over USB or Bluetooth. All the buttons, both sticks and the analog triggers
            report normally, and vibration works in Chrome and Edge. The DualSense&apos;s
            adaptive trigger resistance and haptic feedback are not exposed to browsers, so
            those two features can&apos;t be tested here — everything else can.
          </p>
          <h3>Can I test an Xbox controller?</h3>
          <p>
            Yes. Xbox pads use the standard mapping, so labels line up exactly with the
            physical buttons. Connect by USB, the Xbox Wireless Adapter, or Bluetooth on the
            models that support it.
          </p>
          <h3>Why does the vibration test do nothing?</h3>
          <p>
            Rumble depends on the browser, not the pad. Chrome and Edge support it; Firefox and
            Safari largely don&apos;t, and it usually needs a wired connection. If the readout
            says &ldquo;Not exposed&rdquo;, your browser isn&apos;t offering vibration for that
            controller — it doesn&apos;t mean the motors are dead.
          </p>
          <h3>Is my controller data sent anywhere?</h3>
          <p>
            No. Button presses and stick positions are read by JavaScript in your browser and
            displayed on the page. Nothing is transmitted, logged or stored, and everything is
            discarded when you close the tab.
          </p>
          <h3>Can I test a joystick or racing wheel?</h3>
          <p>
            Yes — flight sticks, racing wheels and arcade sticks all appear as gamepads. They
            typically report more than four axes and use a non-standard mapping, so the tiles
            below will be labelled by number rather than by button name. The values are still
            accurate.
          </p>
        </>
      }
    >
      <GamepadTester />
    </ToolLayout>
  );
}
