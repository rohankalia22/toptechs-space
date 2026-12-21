import type { Metadata } from "next";
import Link from "next/link";
import ToolLayout from "@/components/tools/ToolLayout";
import KeyboardTester from "@/components/tools/KeyboardTester";
import { getTool, toolPath } from "@/lib/tools";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://toptechs.space";
const tool = getTool("keyboard-tester")!;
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
        ["Works on", "Windows, macOS, Linux, ChromeOS"],
        ["Reads", "Physical key codes, not characters"],
        ["Layouts", "Full 104-key and laptop"],
        ["Detects", "Dead keys, stuck keys, rollover limits"],
        ["Uploads", "Nothing — all client-side"],
      ]}
      guide={
        <>
          <h2>How to test your keyboard</h2>
          <p>
            Work along the board one row at a time and press each key firmly once. A key turns{" "}
            <strong>orange</strong> while it is held down and stays highlighted once released,
            so the untested keys are whatever is still grey. The counter tells you how many of
            the layout&apos;s keys have registered, and the panel below lists exactly which ones
            haven&apos;t.
          </p>
          <p>
            If you&apos;re on a laptop, switch to <strong>Laptop layout</strong> so the number
            pad isn&apos;t counted against you. Media keys, Fn and programmable macro keys
            aren&apos;t part of the standard layout — press them and they appear under
            &ldquo;Extra keys detected&rdquo;.
          </p>

          <h2>What this test can find</h2>
          <p>
            The test reads the browser&apos;s raw key events, so it sees what the keyboard
            actually reports rather than what Windows or macOS decides to do with it. That makes
            four common faults visible.
          </p>
          <ul>
            <li>
              <strong>Dead keys</strong> — press it and nothing lights up. Usually debris under
              the cap, a failed switch, or a damaged trace on a membrane board.
            </li>
            <li>
              <strong>Stuck keys</strong> — a cap stays orange after you let go. That single key
              is holding the whole keyboard hostage and explains &ldquo;typing on its own&rdquo;
              behaviour.
            </li>
            <li>
              <strong>Ghosting and rollover limits</strong> — hold six or seven keys at once and
              watch the <em>max</em> figure. Cheap membrane keyboards stop registering at three
              to six simultaneous keys, which is what makes them frustrating for gaming.
            </li>
            <li>
              <strong>Wrong character mapping</strong> — the key registers but produces the wrong
              letter. Compare the cap you pressed with the &ldquo;Character&rdquo; readout; a
              mismatch means your OS keyboard layout is set to the wrong language, not a hardware
              fault.
            </li>
          </ul>

          <h2>Why some keys still won&apos;t register</h2>
          <p>
            A grey key is not always a broken key. Four limits are worth knowing before you
            conclude your keyboard is faulty.
          </p>
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Why it may not show</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>F11, F12, F5</td>
                <td>
                  The browser claims these first (fullscreen, developer tools, reload). A web page
                  cannot override them.
                </td>
              </tr>
              <tr>
                <td>Windows / Cmd key</td>
                <td>
                  Handled by the operating system before the browser sees it, so the Start menu or
                  Spotlight may open. It usually still registers.
                </td>
              </tr>
              <tr>
                <td>Fn</td>
                <td>
                  Fn is wired inside the keyboard itself and produces no browser event on most
                  laptops. Test what Fn <em>does</em> instead — Fn + brightness, for example.
                </td>
              </tr>
              <tr>
                <td>PrtSc, Pause, Insert, NumLock</td>
                <td>
                  Absent on most Mac keyboards and many compact boards, so they stay grey and can
                  be ignored.
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Ctrl and Cmd combinations are deliberately let through so you can still reload or
            switch tabs while the test runs. Use <strong>Pause capture</strong> if you need the
            page to behave normally again.
          </p>

          <h2>A key is dead — now what?</h2>
          <p>
            Try the cheap fixes first, in this order. Shut the machine down and clean around the
            key with compressed air; a single dead key on an otherwise healthy board is debris far
            more often than failure. Then check the OS layout (Windows: Settings → Time &amp;
            language → Language &amp; region) in case the problem is mapping rather than hardware.
            On a desktop, try the keyboard on a different USB port and a different computer — that
            isolates the keyboard from the port.
          </p>
          <p>
            If a key is genuinely dead on an external keyboard, replacement is almost always
            cheaper than repair. On a laptop, a single failed key means a keyboard assembly swap,
            so an external keyboard is the sensible stopgap — see our guide to the{" "}
            <Link href="/gadgets/best-mechanical-keyboards-for-typing">
              best mechanical keyboards for typing
            </Link>
            , where hot-swappable switches let you replace one failed switch instead of the whole
            board.
          </p>
          <p>
            Checking a second-hand laptop? Keep going: the{" "}
            <Link href="/tools/mouse-test">mouse and trackpad test</Link> covers the other input
            device, and the{" "}
            <Link href="/tools/dead-pixel-test">dead pixel test</Link> checks the screen.
          </p>

          <h2>Frequently asked questions</h2>
          <h3>Is this keyboard tester safe? Are my keystrokes recorded?</h3>
          <p>
            It is safe. The test runs entirely as JavaScript inside your own browser tab and there
            is no server involved — no keystroke, and nothing you type, is transmitted, logged or
            stored by TopTechs. Closing the tab discards everything.
          </p>
          <h3>Does it work on a phone or tablet?</h3>
          <p>
            Only with a physical keyboard attached. An on-screen keyboard doesn&apos;t produce the
            hardware key events this test reads, so pair a Bluetooth keyboard to your phone or
            tablet and it will register normally.
          </p>
          <h3>How do I test whether my keyboard has ghosting?</h3>
          <p>
            Hold down as many keys as you can at once — six or more, spread across the board — and
            read the <em>max</em> figure next to &ldquo;Held now&rdquo;. If it stops climbing at
            three or four, your keyboard cannot register those combinations simultaneously. Full
            N-key rollover keyboards keep counting.
          </p>
          <h3>Why does my Caps Lock look stuck?</h3>
          <p>
            Caps Lock, Num Lock and Scroll Lock are toggles, and some systems — macOS in
            particular — only report half of the press. This tester releases those three keys
            automatically after half a second so they never appear falsely stuck.
          </p>
        </>
      }
    >
      <KeyboardTester />
    </ToolLayout>
  );
}
