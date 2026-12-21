import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="chip mb-4">404</p>
      <h1 className="text-4xl sm:text-6xl font-bold">
        Page <span className="text-orange">not found</span>
      </h1>
      <p className="mt-4 max-w-md text-ink-dim">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/" className="btn-primary mt-8">
        Back to home
      </Link>
    </div>
  );
}
