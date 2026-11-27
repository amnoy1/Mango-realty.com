import Link from "next/link";
import Footer from "@/components/layout/Footer";

// Shared shell for plain text pages (accessibility statement, privacy policy).
export default function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <main className="min-h-screen bg-[var(--color-cream)]" dir="rtl">
        <div className="bg-[var(--color-luxury-black)] pt-28 pb-12 px-4">
          <div className="max-w-3xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 text-white/60 hover:text-[var(--color-gold)] transition-colors text-sm mb-6">
              → חזרה לעמוד הבית
            </Link>
            <h1 className="text-3xl md:text-4xl font-black text-white">{title}</h1>
            <p className="text-white/60 text-sm mt-3">עודכן לאחרונה: {updated}</p>
          </div>
        </div>
        <article className="max-w-3xl mx-auto px-4 py-12 text-[var(--color-luxury-black)]/80 leading-relaxed space-y-4 [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-[var(--color-luxury-black)] [&_h2]:pt-6 [&_ul]:list-disc [&_ul]:pr-6 [&_ul]:space-y-1.5 [&_a]:text-[var(--color-luxury-black)] [&_a]:underline [&_a]:underline-offset-2">
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}
