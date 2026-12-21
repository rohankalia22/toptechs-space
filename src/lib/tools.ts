/**
 * Registry for the Device Lab tools (/tools/<slug>).
 *
 * One entry per tool. The hub page, the header dropdown, each tool page's
 * "next test" link and the sitemap all read from here, so a new tool needs:
 * an entry below, a route at (site)/tools/<slug>, and its client component.
 *
 * Titles/descriptions carry the primary keyword near the front (see the blog
 * writing playbook) — the volumes that drove each choice are in
 * research/keywords-*.json, pulled from Google Keyword Planner.
 */

export type ToolStatus = "live" | "soon";

/** Which hardware the test exercises — shown on the card. */
export type ToolDevice = "pc" | "phone" | "both";

/** Hub grouping. */
export type ToolGroup = "input" | "gaming" | "display" | "audio" | "camera" | "system";

export type Tool = {
  slug: string;
  /** Short name for cards, dropdown and the rail. */
  name: string;
  /** Meta/OG title — keyword-first, under ~60 chars. */
  title: string;
  /** <h1> text. */
  h1: string;
  /** Meta description, ~150–160 chars. */
  description: string;
  /**
   * The BLUF / quick answer that opens the page: a self-contained 40–60 word
   * block for featured snippets and AI Overview citation (AEO).
   */
  quickAnswer: string;
  /** One-line card blurb. */
  blurb: string;
  group: ToolGroup;
  device: ToolDevice;
  status: ToolStatus;
  /** SVG path `d` strings drawn in a 24×24 stroked viewBox. */
  paths: string[];
};

export const TOOLS: Tool[] = [
  {
    slug: "keyboard-tester",
    name: "Keyboard Tester",
    title: "Keyboard Tester — Test Every Key Online, Free",
    h1: "Keyboard Tester",
    description:
      "Free online keyboard tester. Press each key and see it light up instantly to find dead, stuck or repeating keys. Works for laptop and full 104-key keyboards. Nothing is uploaded.",
    quickAnswer:
      "Press every key on your keyboard and watch it light up below. Any cap that stays grey after a firm press is a dead or failing key, and a cap that stays orange after you let go is stuck. The test is free, needs no download, and your keystrokes never leave this page.",
    blurb: "Find dead, stuck or ghosting keys. Every key lights up as you press it.",
    group: "input",
    device: "pc",
    status: "live",
    paths: ["M2 6.5h20v11H2z", "M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 14h12"],
  },
  {
    slug: "mouse-test",
    name: "Mouse & Click Test",
    title: "Mouse Test & Click Test: Buttons, Wheel, Double-Click",
    h1: "Mouse Test",
    description:
      "Free online mouse tester and click test. Check left, right, middle and side buttons and the scroll wheel, and catch a worn switch that double-clicks.",
    quickAnswer:
      "Click each button on your mouse and scroll the wheel. In this mouse click test, every press lights up below as you make it, so you can see which buttons work. It also measures the gap between clicks to catch a worn switch that double-clicks on one press. Free, and nothing is installed.",
    blurb: "Every button, the wheel, and a double-click fault detector.",
    group: "input",
    device: "pc",
    status: "live",
    paths: ["M8 3.5h8v17H8z", "M12 7v4M8 12h8"],
  },
  {
    slug: "touch-screen-test",
    name: "Touch Screen Test",
    title: "Touch Screen Test — Find Dead Zones & Multi-Touch",
    h1: "Touch Screen Test",
    description:
      "Free touch screen test. Drag across the grid to reveal dead touch zones, and press several fingers at once to check multi-touch. Runs in your phone or tablet browser.",
    quickAnswer:
      "Drag your finger slowly over every part of the grid below. Any square that stays empty is a dead touch zone. Press several fingers down at once and the counter shows how many simultaneous touches your screen registers — ten is normal on a modern phone.",
    blurb: "Draw across the grid to find dead zones; counts multi-touch points.",
    group: "input",
    device: "phone",
    status: "live",
    paths: ["M7 4h10v16H7z", "M9.5 8.5c1.5 2 3.5 4 5 5.5"],
  },
  {
    slug: "gamepad-tester",
    name: "Gamepad Tester",
    title: "Gamepad Tester — Test Any Controller Online",
    h1: "Gamepad Tester",
    description:
      "Free online gamepad tester for PS5, PS4, Xbox and PC controllers. Check every button, both analog sticks, the triggers and vibration — and measure stick drift.",
    quickAnswer:
      "Connect your controller and press any button on it to wake it up. Every button, trigger and stick then appears live below. Use the stick drift test to measure whether a stick still reports movement when you let go — the fault behind a camera that creeps or a character that walks on its own.",
    blurb: "Every button, both sticks, triggers, rumble and a stick drift meter.",
    group: "gaming",
    device: "pc",
    status: "live",
    paths: [
      "M7 9.5h10a4.5 4.5 0 0 1 4.3 5.8l-.7 2.4a2.2 2.2 0 0 1-4-.4l-.6-1.8H8l-.6 1.8a2.2 2.2 0 0 1-4 .4l-.7-2.4A4.5 4.5 0 0 1 7 9.5z",
      "M8 12.5v2.2M6.9 13.6h2.2M15.4 13h.01M17.2 14.4h.01",
    ],
  },
  {
    slug: "dead-pixel-test",
    name: "Dead Pixel Test",
    title: "Dead Pixel Test — Free Online Screen Test",
    h1: "Dead Pixel Test",
    description:
      "Free full-screen dead pixel test. Cycle solid white, black, red, green and blue screens to spot dead, stuck and bright pixels on a laptop, monitor or phone display.",
    quickAnswer:
      "Go full screen and step through the solid colours below. On each one, look for a dot that stays the wrong colour: a dot that is always black is a dead pixel, and one stuck on red, green or blue is a stuck pixel. Check the black and white screens most carefully.",
    blurb: "Full-screen colour cycle that exposes dead and stuck pixels.",
    group: "display",
    device: "both",
    status: "live",
    paths: ["M3 4h18v13H3z", "M8 21h8M12 17v4", "M10 10.5h.01M15 8h.01"],
  },
  {
    slug: "refresh-rate-test",
    name: "Refresh Rate Test",
    title: "Refresh Rate Test — Check Your Screen's Hz",
    h1: "Refresh Rate Test",
    description:
      "Measure your screen's real refresh rate in the browser. Confirm a 60Hz, 90Hz, 120Hz or 144Hz panel is actually running at its advertised Hz, and watch for dropped frames.",
    quickAnswer:
      "This test counts how many frames your browser draws per second and reports the result in hertz. A 60Hz screen measures about 60, a 120Hz screen about 120. If a panel sold as 120Hz measures 60, it is running at half its rated speed — usually a display setting, not a fault.",
    blurb: "Measures the Hz your panel is really running at, live.",
    group: "display",
    device: "both",
    status: "live",
    paths: ["M12 4a8 8 0 1 1-8 8", "M4 4v5h5", "M12 8.5v4l3 2"],
  },
  {
    slug: "screen-resolution",
    name: "Screen & Device Info",
    title: "What Is My Screen Resolution? Free Checker",
    h1: "Screen Resolution & Device Info",
    description:
      "See your real screen resolution, pixel ratio, colour depth, viewport size, CPU cores and browser details in one place — useful when a listing's specs look inflated.",
    quickAnswer:
      "Your screen resolution and every other display detail your browser can read are listed below, updating live as you resize or rotate. Physical resolution is the CSS size multiplied by the device pixel ratio, which is why a phone reporting 390 × 844 is really a 1170 × 2532 panel.",
    blurb: "Resolution, pixel ratio, cores and browser facts at a glance.",
    group: "system",
    device: "both",
    status: "live",
    paths: ["M3 5h18v11H3z", "M8 20h8M12 16v4", "M6.5 8.5h5v4h-5z"],
  },
  {
    slug: "mic-test",
    name: "Microphone Test",
    title: "Microphone Test — Test Your Mic Online Free",
    h1: "Microphone Test",
    description:
      "Test your microphone online with a live level meter, a decibel readout and instant playback. Confirm the right mic is picking up sound. Audio never leaves your device.",
    quickAnswer:
      "Allow microphone access and speak normally — the meter below moves with your voice and the level shows in dBFS. If the meter stays flat, your microphone is muted, blocked or the wrong input is selected. Record a clip and play it back to hear exactly what a caller hears.",
    blurb: "Live input meter, dB readout, plus record-and-play-back.",
    group: "audio",
    device: "both",
    status: "live",
    paths: ["M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z", "M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"],
  },
  {
    slug: "speaker-test",
    name: "Speaker & Stereo Test",
    title: "Speaker Test — Left/Right Sound Check Online",
    h1: "Speaker Test",
    description:
      "Free online speaker test. Play left and right channels separately to check stereo sound on speakers and headphones, and catch a dead driver or swapped wiring.",
    quickAnswer:
      "This left and right sound test plays each channel one at a time. You should hear each tone only from the side named on screen. If you hear nothing, that driver or channel is dead. If the sides are swapped, your cable or audio settings are wrong. Start at a low volume.",
    blurb: "Left/right channel check, tone sweep and a hearing range test.",
    group: "audio",
    device: "both",
    status: "live",
    paths: ["M4 9.5h3.5L13 5v14L7.5 14.5H4z", "M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"],
  },
  {
    slug: "webcam-test",
    name: "Webcam Test",
    title: "Webcam Test — Free Online Camera Test",
    h1: "Webcam Test",
    description:
      "Free webcam test with live preview. Check your camera works, see its real capture resolution and frame rate, switch lenses and take a snapshot. No video is uploaded.",
    quickAnswer:
      "Allow camera access and your live preview appears below, along with the resolution and frame rate the camera is actually delivering. A black preview with no error usually means another app is already holding the camera — close Zoom, Teams or Meet and try again.",
    blurb: "Live preview with the camera's true resolution and frame rate.",
    group: "camera",
    device: "both",
    status: "live",
    paths: ["M2.5 7h12v10h-12z", "M14.5 11l7-3.5v9l-7-3.5z"],
  },
];

export const LIVE_TOOLS = TOOLS.filter((t) => t.status === "live");

/**
 * The live count spelled out, for prose ("Ten free tests…"). Derived so that
 * adding a tool never leaves stale copy behind on the hub or the tool pages.
 */
export const LIVE_COUNT_WORD =
  ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][
    LIVE_TOOLS.length
  ] ?? String(LIVE_TOOLS.length);

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** Canonical path for a tool page. */
export function toolPath(slug: string): string {
  return `/tools/${slug}`;
}

/**
 * The tool after this one, for the "next test" link that turns the set into a
 * guided walk-through. Wraps around, and only ever points at a built tool.
 */
export function nextTool(slug: string): Tool {
  const live = LIVE_TOOLS;
  const i = live.findIndex((t) => t.slug === slug);
  return live[(i + 1) % live.length];
}

export const DEVICE_LABEL: Record<ToolDevice, string> = {
  pc: "Laptop & PC",
  phone: "Phone & tablet",
  both: "Any device",
};

export const GROUP_LABEL: Record<ToolGroup, string> = {
  input: "Keyboard, mouse & touch",
  gaming: "Controllers & gaming",
  display: "Screen & display",
  audio: "Sound & microphone",
  camera: "Camera",
  system: "System info",
};

export const GROUP_ORDER: ToolGroup[] = [
  "input",
  "gaming",
  "display",
  "audio",
  "camera",
  "system",
];
