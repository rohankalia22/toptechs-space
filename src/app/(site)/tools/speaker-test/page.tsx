import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import SpeakerTest from "@/components/tools/SpeakerTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("speaker-test")!;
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
        ["Works on", "Laptop speakers, loudspeakers, headphones, earbuds, soundbars"],
        ["Signal", "Pure sine tone, true hard left/right"],
        ["Range", "20 Hz – 20 kHz sweep"],
        ["Volume", "Capped well below full scale"],
        ["Uploads", "Nothing — tones generated on your device"],
      ]}
      guide={
        <>
          <h2>How to test your left and right speakers</h2>
          <p>
            Turn your system volume down to about a quarter first. Press{" "}
            <strong>Play left</strong> — you should hear a steady tone from the left side
            only. Then press <strong>Play right</strong>. If both sides produce sound at
            roughly equal volume and each one comes from the correct side, your output is
            working and correctly wired.
          </p>
          <p>
            Unlike a balance slider, this stereo test uses a channel merger to send the tone to one
            channel and true silence to the other, so no sound bleeds between sides. That
            makes a genuinely dead driver unmistakable.
          </p>

          <h2>What each result tells you</h2>
          <table>
            <thead>
              <tr>
                <th>What you hear</th>
                <th>What it means</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Both sides, correct sides</td>
                <td>Output and wiring are fine</td>
              </tr>
              <tr>
                <td>One side silent</td>
                <td>Dead driver, broken cable core, or a bad jack connection</td>
              </tr>
              <tr>
                <td>Sides swapped</td>
                <td>Cable wired backwards, or L/R reversed in your audio settings</td>
              </tr>
              <tr>
                <td>Both sides play on every test</td>
                <td>Mono output — normal on a single-speaker phone or a mono Bluetooth speaker</td>
              </tr>
              <tr>
                <td>Crackle or buzz at some frequencies</td>
                <td>A loose driver, a rattling case, or a torn cone</td>
              </tr>
              <tr>
                <td>Sound cuts out when you move the cable</td>
                <td>Failing 3.5 mm jack or a fractured wire near the plug</td>
              </tr>
            </tbody>
          </table>

          <h2>What is the human hearing range?</h2>
          <p>
            Healthy young human hearing spans roughly <strong>20 Hz to 20,000 Hz</strong>.
            The top of that range falls with age — a process called presbycusis — and most
            adults over 30 stop hearing much above 15–16 kHz. Losing the top octave is normal
            and does not affect speech or music, which live mostly between 80 Hz and 8 kHz.
          </p>
          <p>
            Use the sweep to find your own limit: start it, listen, and note the number where
            the tone vanishes. Two caveats make this indicative rather than clinical — small
            speakers physically cannot reproduce very low or very high frequencies, and no
            browser test can control for the volume you set. It tells you about your gear as
            much as your ears.
          </p>
          <ul>
            <li>
              <strong>20–60 Hz</strong> — deep bass. Laptop and phone speakers reproduce
              almost none of this, so silence here is normal.
            </li>
            <li>
              <strong>100–250 Hz</strong> — bass and the fundamentals of most voices.
            </li>
            <li>
              <strong>440 Hz</strong> — concert-pitch A, the safest all-round test tone.
            </li>
            <li>
              <strong>1–4 kHz</strong> — where human hearing is most sensitive and speech
              clarity lives.
            </li>
            <li>
              <strong>10 kHz and up</strong> — air and sparkle in music, and the first band
              lost with age.
            </li>
          </ul>

          <h2>Is my speaker damaged or just small?</h2>
          <p>
            A damaged driver distorts, rattles or buzzes at frequencies where it should be
            clean, and the problem is repeatable at the same frequency every time. A small
            speaker simply produces nothing at the extremes — clean silence at 30 Hz on a
            laptop is physics, not a fault. Set the tone to 440 Hz and raise the volume
            gradually: if it stays clean there, the driver is intact.
          </p>
          <p>
            Rattles that only appear at certain frequencies often come from the case, not the
            driver — a loose port cover or a phone case resonating. Take the case off and
            test again before you write off the speaker.
          </p>

          <h2>Left and right audio test for headphones and earbuds</h2>
          <p>
            Wear them normally and run the left and right tests. Then use{" "}
            <strong>Auto L / R</strong>, which alternates sides every 1.3 seconds — this
            makes an imbalance far easier to hear than comparing from memory. On true
            wireless earbuds, test each bud with the other one in its case, because many
            models silently fall back to mono when one bud disconnects.
          </p>
          <p>
            If one side is dead, try a different cable or source device before concluding the
            headphones have failed — cable faults near the plug are far more common than
            driver failures. Replacing them? See our{" "}
            <Link href="/gadgets/best-over-ear-wireless-headphones">
              best over-ear wireless headphones
            </Link>
            ,{" "}
            <Link href="/gadgets/best-headphones">best headphones overall</Link> and{" "}
            <Link href="/gadgets/best-portable-bluetooth-speakers">
              best portable Bluetooth speakers
            </Link>{" "}
            guides.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>How do I test my laptop speakers?</h3>
          <p>
            Open this page on the laptop, set the volume to about a quarter, then press Play
            left and Play right. A laptop with stereo speakers plays each tone from its own
            side. Expect little or nothing at 60 Hz and below, since laptop speakers reproduce
            almost none of that deep bass.
          </p>
          <h3>Do I need an app for an online speaker test?</h3>
          <p>
            No. Your browser generates the tones on your device, so this online speaker test
            runs on phones, laptops and desktops with nothing to install, and no sound is
            uploaded. It only needs the Web Audio API, which Chrome, Edge, Safari and Firefox
            all support.
          </p>
          <h3>Why can I hear the tone from both sides when I press Left?</h3>
          <p>
            Either your device has a single speaker, or your audio output is set to mono. On
            Windows check Settings → Accessibility → Audio for a &ldquo;Mono audio&rdquo;
            switch; on iOS and Android the same option lives under Accessibility. Bluetooth
            speakers frequently downmix to mono regardless. Turn mono off to check stereo sound.
          </p>
          <h3>Is this speaker test safe for my hearing or my speakers?</h3>
          <p>
            The output is capped well below full scale and every tone ramps in smoothly rather
            than starting with a click, which protects drivers. The real risk is your own
            volume setting, so start low. Avoid holding high-frequency tones at loud volumes
            near your ears — that is genuinely uncomfortable and unnecessary.
          </p>
          <h3>Can I test a soundbar or home theatre with this?</h3>
          <p>
            You can test the front left and right channels, which is what a stereo browser
            output can address. Surround, centre and subwoofer channels need a multichannel test
            source, so use your receiver&apos;s built-in channel test tones for those.
          </p>
          <h3>The tone sounds wobbly or distorted. Is my speaker broken?</h3>
          <p>
            Try a lower volume first. Most small speakers distort well before their maximum
            volume, and what sounds like damage at 80% is often clean at 30%. If distortion
            persists at low volume at 440 Hz, the driver is likely damaged.
          </p>
        </>
      }
    >
      <SpeakerTest />
    </ToolLayout>
  );
}
