import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-200/60 mt-16">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
        <p>&copy; {new Date().getFullYear()} MyEventMyVenue &middot; East London venue intelligence</p>
        <div className="flex items-center gap-5">
          <Link href="/plan" className="hover:text-gray-600 transition-colors">Plan an event</Link>
          <Link href="/venues" className="hover:text-gray-600 transition-colors">Browse venues</Link>
          <Link href="/submit" className="hover:text-gray-600 transition-colors">Submit a venue</Link>
        </div>
      </div>
    </footer>
  );
}
