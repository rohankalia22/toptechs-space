// Standalone Google "Preferred Sources" button — placed under the article title.
export default function PreferredSourceButton() {
  return (
    <a
      href="https://google.com/preferences/source?q=toptechs.space"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(0,0,0,0.12)] bg-white px-5 py-2.5 text-sm font-medium text-[#3c4043] shadow-sm transition-shadow hover:shadow-md"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/google.svg" width={18} height={18} alt="Google" className="shrink-0" />
      Add TopTechs as a preferred source
    </a>
  );
}
