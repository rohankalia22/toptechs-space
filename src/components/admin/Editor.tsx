"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef, useState } from "react";

type Props = {
  content: string;
  onChange: (html: string) => void;
};

const IMAGE_PROVIDERS = [
  { id: "gemini", label: "Gemini — best quality (~500/day)" },
  { id: "cloudflare", label: "Cloudflare Flux (~2000/day)" },
  { id: "pollinations", label: "Pollinations — no key, instant" },
] as const;

export default function Editor({ content, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline AI image generation
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiProvider, setAiProvider] =
    useState<(typeof IMAGE_PROVIDERS)[number]["id"]>("gemini");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false },
      }),
      Image,
      Placeholder.configure({ placeholder: "Write your article here…" }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) {
    return (
      <div className="min-h-[420px] rounded-xl border border-line bg-[rgba(5,7,15,0.6)] p-4 text-sm text-ink-dim">
        Loading editor…
      </div>
    );
  }

  async function uploadImage(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    if (!res.ok) {
      alert("Image upload failed.");
      return;
    }
    const { url } = await res.json();
    editor?.chain().focus().setImage({ src: url }).run();
  }

  async function generateInlineImage() {
    const prompt = aiPrompt.trim();
    if (!prompt) {
      setAiError("Describe the image first.");
      return;
    }
    setAiError(null);
    setAiBusy(true);
    const res = await fetch("/api/admin/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, provider: aiProvider }),
    });
    setAiBusy(false);
    if (res.ok) {
      const { url } = await res.json();
      editor?.chain().focus().setImage({ src: url, alt: prompt }).run();
      setAiPrompt("");
      setAiOpen(false);
    } else {
      const data = await res.json().catch(() => ({}));
      setAiError(data.error || "Image generation failed.");
    }
  }

  function setLink() {
    const previous = editor?.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", previous ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor?.chain().focus().unsetLink().run();
      return;
    }
    editor?.chain().focus().setLink({ href: url }).run();
  }

  const btn = (active: boolean) =>
    `rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
      active ? "bg-[rgba(255,74,28,0.15)] text-orange" : "text-ink-dim hover:text-ink"
    }`;

  return (
    <div className="rounded-xl border border-line bg-[rgba(5,7,15,0.6)]">
      <div className="flex flex-wrap items-center gap-1 border-b border-line p-2">
        <button type="button" className={btn(editor.isActive("bold"))} onClick={() => editor.chain().focus().toggleBold().run()}>
          B
        </button>
        <button type="button" className={btn(editor.isActive("italic"))} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <em>I</em>
        </button>
        <button type="button" className={btn(editor.isActive("heading", { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </button>
        <button type="button" className={btn(editor.isActive("heading", { level: 3 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          H3
        </button>
        <button type="button" className={btn(editor.isActive("bulletList"))} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          • List
        </button>
        <button type="button" className={btn(editor.isActive("orderedList"))} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1. List
        </button>
        <button type="button" className={btn(editor.isActive("blockquote"))} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          &ldquo;Quote&rdquo;
        </button>
        <button type="button" className={btn(editor.isActive("codeBlock"))} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          {"</>"}
        </button>
        <button type="button" className={btn(editor.isActive("link"))} onClick={setLink}>
          Link
        </button>
        <button type="button" className={btn(false)} onClick={() => fileInputRef.current?.click()}>
          Image
        </button>
        <button type="button" className={btn(aiOpen)} onClick={() => setAiOpen((v) => !v)}>
          ✨ AI Image
        </button>
        <span className="mx-1 h-4 w-px bg-line" />
        <button type="button" className={btn(false)} onClick={() => editor.chain().focus().undo().run()}>
          ↺
        </button>
        <button type="button" className={btn(false)} onClick={() => editor.chain().focus().redo().run()}>
          ↻
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadImage(file);
            e.target.value = "";
          }}
        />
      </div>
      {aiOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-[rgba(255,74,28,0.04)] p-2">
          <input
            className="input min-w-[200px] flex-1 text-sm"
            placeholder="Describe the image to insert…"
            value={aiPrompt}
            autoFocus
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !aiBusy) {
                e.preventDefault();
                generateInlineImage();
              }
            }}
          />
          <select
            className="input w-auto text-sm"
            value={aiProvider}
            onChange={(e) =>
              setAiProvider(e.target.value as (typeof IMAGE_PROVIDERS)[number]["id"])
            }
          >
            {IMAGE_PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn-primary justify-center text-sm"
            disabled={aiBusy}
            onClick={generateInlineImage}
          >
            {aiBusy ? "Generating…" : "Insert"}
          </button>
          {aiError && <span className="w-full text-xs text-danger">{aiError}</span>}
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
