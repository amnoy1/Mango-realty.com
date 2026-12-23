import { BarChart3, Info } from "lucide-react";
import { formatPrice, todayHe, MIN_SAMPLE, type MarketStats } from "@/lib/market-stats";

// Asking-price snapshot from listings on the market right now (Mango + partner
// offices). Server component: rendered into the cached page, no client JS.
export default function MarketStatsBox({ stats, place }: { stats: MarketStats; place: string }) {
  const enough = stats.average !== null;

  return (
    <section className="mt-12 pt-10 border-t border-black/8">
      <div className="flex items-center gap-2 mb-1">
        <BarChart3 size={17} className="text-[var(--color-gold)]" />
        <h2 className="text-xl font-black text-[var(--color-luxury-black)]">מחירי שיווק ב{place} עכשיו</h2>
      </div>
      <p className="text-sm text-[var(--color-luxury-black)]/50 mb-6">
        לפי {stats.count} נכסים למגורים שמוצעים ברגע זה למכירה ב{place}, נכון ל-{todayHe()}
      </p>

      {enough ? (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="rounded-2xl bg-white px-5 py-4">
              <div className="text-xs text-[var(--color-luxury-black)]/45 mb-1">מחיר מבוקש ממוצע עכשיו</div>
              <div className="text-2xl font-black text-[var(--color-luxury-black)]">{formatPrice(stats.average!)}</div>
            </div>
            {stats.averagePerSqm !== null && (
              <div className="rounded-2xl bg-white px-5 py-4">
                <div className="text-xs text-[var(--color-luxury-black)]/45 mb-1">מחיר מבוקש ממוצע למ&quot;ר עכשיו</div>
                <div className="text-2xl font-black text-[var(--color-luxury-black)]">{formatPrice(stats.averagePerSqm)}</div>
              </div>
            )}
          </div>

          {stats.byRooms.length > 0 && (
            <table className="w-full text-sm mb-6">
              <caption className="sr-only">מחיר מבוקש ממוצע לפי מספר חדרים</caption>
              <thead>
                <tr className="text-[var(--color-luxury-black)]/45 text-xs">
                  <th scope="col" className="text-right font-semibold pb-2">מספר חדרים</th>
                  <th scope="col" className="text-right font-semibold pb-2">נכסים בשוק</th>
                  <th scope="col" className="text-right font-semibold pb-2">מחיר מבוקש ממוצע עכשיו</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {stats.byRooms.map((r) => (
                  <tr key={r.label}>
                    <td className="py-2.5 font-semibold text-[var(--color-luxury-black)]">{r.label}</td>
                    <td className="py-2.5 text-[var(--color-luxury-black)]/60">{r.count}</td>
                    <td className="py-2.5 font-bold text-[var(--color-luxury-black)]">{formatPrice(r.average!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <p className="text-sm text-[var(--color-luxury-black)]/60 mb-6">
          כרגע יש פחות מ-{MIN_SAMPLE} נכסים בשוק באזור הזה, ולכן לא מוצג מחיר ממוצע.
        </p>
      )}

      <div className="flex items-start gap-1.5 text-[11px] text-[var(--color-luxury-black)]/40 leading-relaxed">
        <Info size={11} className="mt-0.5 shrink-0" />
        <span>
          מחירי שיווק (מחיר מבוקש) של נכסים המוצעים למכירה ברגע זה בשוק.
          <br />
          אלה אינם מחירי עסקאות. הטבלה לפי מספר חדרים כוללת דירות בלבד, בלי בתים פרטיים ווילות. מתעדכן באופן שוטף; נתון מוצג רק כשהוא מבוסס על מספר מספק של נכסים.
        </span>
      </div>
    </section>
  );
}
