import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import WebcamTest from "@/components/tools/WebcamTest";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("webcam-test")!;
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
        ["Shows", "True resolution, measured FPS, device name"],
        ["Extras", "Snapshot, mirror toggle, camera switch"],
        ["Uploads", "Nothing — no frame leaves your device"],
        ["Needs", "Camera permission for this site"],
      ]}
      guide={
        <>
          <h2>How to test your webcam</h2>
          <p>
            Press <strong>Start camera test</strong> and allow access. Your live preview
            appears immediately, along with the resolution and frame rate the camera is
            actually delivering. Check that the image is sharp, correctly exposed and the
            right way up, then take a snapshot to inspect detail at full size.
          </p>
          <p>
            The preview is mirrored by default because that is what video-call apps show
            you. Mirroring affects only your own view — the person on the other end always
            sees the unmirrored image, which is why text held up to a webcam looks backwards
            to you but reads correctly to them. Turn mirroring off to see what they see.
          </p>

          <h2>What resolution is my webcam really?</h2>
          <p>
            The number above is measured from the actual video stream, not read from a
            marketing spec. This test asks for 1080p and reports whatever the camera can
            genuinely deliver, so a webcam advertised as &ldquo;Full HD&rdquo; that reports
            1280 × 720 is upscaling — a common finding on cheap USB cameras and older
            laptops.
          </p>
          <table>
            <thead>
              <tr>
                <th>Reported</th>
                <th>Name</th>
                <th>Verdict for calls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>640 × 480</td>
                <td>VGA</td>
                <td>Dated — visibly soft, common on budget laptops</td>
              </tr>
              <tr>
                <td>1280 × 720</td>
                <td>720p HD</td>
                <td>Fine for meetings; still the most common laptop webcam</td>
              </tr>
              <tr>
                <td>1920 × 1080</td>
                <td>1080p Full HD</td>
                <td>Good; sharp enough for recording and streaming</td>
              </tr>
              <tr>
                <td>2560 × 1440 or more</td>
                <td>1440p / 4K</td>
                <td>Excellent, but most calling apps downscale it anyway</td>
              </tr>
            </tbody>
          </table>
          <p>
            Frame rate matters as much as resolution. 30 fps looks natural; anything near 15
            fps looks stuttery and is usually caused by poor lighting, because the camera
            lengthens its exposure to compensate for a dark room.
          </p>

          <h2>Why is my webcam showing a black screen?</h2>
          <p>
            A black preview with no error message almost always means another application
            already holds the camera. Windows and macOS allow only one app exclusive access
            at a time, so Zoom, Teams, Meet, Discord, OBS or the Camera app will block the
            browser silently. Quit the app completely, then reload this page.
          </p>
          <ul>
            <li>
              <strong>Privacy shutter:</strong> many laptops have a physical slider over the
              lens, or a Fn key that disables the camera in firmware. Check both.
            </li>
            <li>
              <strong>Windows:</strong> Settings → Privacy &amp; security → Camera, and make
              sure camera access and desktop-app access are both on.
            </li>
            <li>
              <strong>macOS:</strong> System Settings → Privacy &amp; Security → Camera, then
              tick your browser.
            </li>
            <li>
              <strong>Blocked permission:</strong> if you pressed Block once, the browser
              will not ask again. Clear it from the padlock icon in the address bar.
            </li>
          </ul>

          <h2>Checking a second-hand laptop&apos;s camera</h2>
          <p>
            On a used device, look past &ldquo;does it turn on&rdquo;. Confirm the reported
            resolution matches what the model is supposed to have, watch the measured frame
            rate for a few seconds to catch a failing sensor that drops frames, and check
            the snapshot for a milky haze — a sign of moisture damage behind the lens. Then
            run the <Link href="/tools/mic-test">microphone test</Link>, because a laptop
            camera and its microphone array often fail together after liquid damage.
          </p>
          <p>
            Buying instead? Our{" "}
            <Link href="/laptops/best-laptops-for-students-india-2026">
              best laptops for students in India
            </Link>{" "}
            guide flags which models still ship a 720p webcam, and if you are setting up for
            video calls, our{" "}
            <Link href="/gadgets/best-over-ear-wireless-headphones">
              best over-ear wireless headphones
            </Link>{" "}
            picks cover the audio half.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Is this webcam test safe? Is my video recorded?</h3>
          <p>
            It is safe. The video stream is rendered directly in your browser and no frame is
            ever uploaded, logged or stored by TopTechs. Snapshots are created in your
            browser&apos;s memory and disappear when you close the tab. The camera light goes
            out as soon as you press Stop.
          </p>
          <h3>Can I test my webcam and microphone at the same time?</h3>
          <p>
            This page tests the camera only, deliberately — asking for both permissions at
            once means one refusal blocks both tests. Run the{" "}
            <Link href="/tools/mic-test">microphone test</Link> straight afterwards; together
            they cover everything a video call needs.
          </p>
          <h3>Why does my camera look grainy or dark?</h3>
          <p>
            Almost always lighting, not the camera. Webcam sensors are tiny, so they need far
            more light than a phone. Face a window or put a lamp behind your screen pointing
            at you, and avoid a bright window behind you — backlighting forces the camera to
            expose for the window and leaves your face in shadow.
          </p>
          <h3>Does it work on a phone?</h3>
          <p>
            Yes, and both cameras are available. Use the camera picker to switch between the
            front and rear lenses; the rear camera will report a much higher resolution than
            the selfie camera on most phones.
          </p>
        </>
      }
    >
      <WebcamTest />
    </ToolLayout>
  );
}
