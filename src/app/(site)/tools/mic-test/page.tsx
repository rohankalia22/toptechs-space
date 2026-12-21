import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import MicTest from "@/components/tools/MicTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("mic-test")!;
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
        ["Works on", "Windows, macOS, Android, iOS"],
        ["Shows", "Live level, peak, dBFS"],
        ["Playback", "Record a clip and hear it back"],
        ["Processing", "Noise suppression off, for a true reading"],
        ["Uploads", "Nothing — audio stays on your device"],
      ]}
      guide={
        <>
          <h2>How to test your microphone</h2>
          <p>
            Press <strong>Start microphone test</strong> and allow access when your browser
            asks. Speak at your normal call volume from your usual distance. The meter
            should move in time with your voice, and the level should sit somewhere around
            −30 to −12 dBFS on speech peaks. Then record a short clip and play it back.
          </p>
          <p>
            Playback is the part most people skip and the part that matters most. A moving
            meter only proves the microphone is alive; playback tells you whether you sound
            muffled, distant, echoey or clipped — which is what the person on the other end
            of the call actually experiences.
          </p>

          <h2>What the dB numbers mean</h2>
          <p>
            The readout is in dBFS — decibels relative to digital full scale, where 0 dB is
            the loudest signal that can be recorded without distortion. It is not the same
            as the dB SPL a sound-level meter shows, because a browser has no way to know
            how sensitive your microphone hardware is.
          </p>
          <table>
            <thead>
              <tr>
                <th>Level on peaks</th>
                <th>What it means</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Flat at −∞</td>
                <td>No signal at all — muted, blocked or wrong input</td>
                <td>Check the mute key, permissions and the input picker</td>
              </tr>
              <tr>
                <td>−60 to −40 dB</td>
                <td>Very quiet; you&apos;ll sound distant</td>
                <td>Move closer, or raise input gain in system settings</td>
              </tr>
              <tr>
                <td>−30 to −12 dB</td>
                <td>Healthy speech level</td>
                <td>Nothing — this is the target</td>
              </tr>
              <tr>
                <td>Touching 0 dB</td>
                <td>Clipping — the waveform is being chopped flat</td>
                <td>Lower input gain or back off the mic</td>
              </tr>
            </tbody>
          </table>

          <h2>Why is my microphone not working?</h2>
          <p>
            In order of how often it turns out to be the cause: the browser was never
            granted permission; another app is holding the microphone exclusively; the wrong
            input device is selected; a physical mute switch or Fn key is engaged; or the
            operating system&apos;s input volume is at zero. Hardware failure is last on
            that list, not first.
          </p>
          <ul>
            <li>
              <strong>Permission:</strong> click the padlock or camera icon in the address
              bar and allow the microphone for this site, then reload.
            </li>
            <li>
              <strong>Another app:</strong> Zoom, Teams, Meet, Discord and OBS can hold a
              microphone open. Quit them fully — closing the window is often not enough.
            </li>
            <li>
              <strong>Wrong input:</strong> plugging in headphones adds a new input. Use the
              picker above to switch between them.
            </li>
            <li>
              <strong>Windows privacy settings:</strong> Settings → Privacy &amp; security →
              Microphone must allow desktop apps to access it.
            </li>
            <li>
              <strong>macOS:</strong> System Settings → Privacy &amp; Security → Microphone,
              then tick your browser.
            </li>
          </ul>

          <h2>Why do I sound bad even though the meter moves?</h2>
          <p>
            A working microphone and a good-sounding microphone are different things. If the
            level is healthy but playback sounds wrong, the cause is usually the room or the
            position rather than the hardware. Hard walls and bare floors create echo, a
            laptop&apos;s built-in mic sits next to a fan, and a mic more than about 30 cm
            away picks up more room than voice.
          </p>
          <p>
            This test deliberately disables echo cancellation, noise suppression and
            automatic gain, so what you hear is the raw input. Calling apps re-enable those,
            which is why a slightly noisy recording here can still sound fine on a call.
          </p>
          <p>
            If you record or take calls often, a headset beats any built-in microphone
            because it fixes distance — see our picks for the{" "}
            <Link href="/gadgets/best-over-ear-wireless-headphones">
              best over-ear wireless headphones
            </Link>{" "}
            and the{" "}
            <Link href="/gadgets/best-headphones">best headphones overall</Link>.
          </p>

          <h2>Next: check the other half of the call</h2>
          <p>
            A call needs output as well as input. Run the{" "}
            <Link href="/tools/speaker-test">speaker and stereo test</Link> to confirm both
            channels play, and the{" "}
            <Link href="/tools/webcam-test">webcam test</Link> for video. If you are
            recording your screen rather than a call, our guides to{" "}
            <Link href="/how-to/how-to-screen-record-on-windows">
              screen recording on Windows
            </Link>{" "}
            and{" "}
            <Link href="/how-to/how-to-screen-record-on-mac">screen recording on a Mac</Link>{" "}
            cover capturing audio alongside the video.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Is this microphone test safe? Is my voice recorded?</h3>
          <p>
            It is safe. Audio is analysed by JavaScript inside your own browser and is never
            transmitted to any server. If you record a clip, the file is created in your
            browser&apos;s memory and discarded when you close the tab. The microphone is
            released the moment you press Stop.
          </p>
          <h3>Why does my browser keep asking for permission?</h3>
          <p>
            Chrome and Edge grant microphone access per site and remember it; Safari asks
            again more often by design, and private or incognito windows never remember. If
            you previously pressed Block, the browser will not ask again — you have to clear
            it manually from the address-bar icon.
          </p>
          <h3>Can I test my microphone without allowing access?</h3>
          <p>
            No. A web page cannot read a microphone without explicit permission, and that is
            a good thing. Permission is per-site and revocable at any time from the padlock
            icon in the address bar.
          </p>
          <h3>Does it work with a Bluetooth headset?</h3>
          <p>
            Yes. Pair the headset first, then reload this page so it appears in the input
            picker. Bluetooth headsets often register as a separate input from the same
            device&apos;s built-in microphone, so check the picker if the meter stays flat.
          </p>
        </>
      }
    >
      <MicTest />
    </ToolLayout>
  );
}
