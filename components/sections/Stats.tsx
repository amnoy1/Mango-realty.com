"use client";
import { motion } from "framer-motion";
import { Building2, Users, TrendingUp, CalendarDays } from "lucide-react";

// Numbers from Amir 2026-11-27 (real figures, not template ones).
// 200+ = ~20 own listings + ~250 at partner offices reachable through us.
const stats = [
  { icon: Building2,  value: "200+", label: "נכסים למכירה בכפר סבא, אלפי מנשה, רעננה, הרצליה והוד השרון" },
  { icon: TrendingUp, value: "500+", label: "עסקאות מוצלחות" },
  { icon: Users,      value: "100+", label: "סוכני נדל\"ן מצטיינים שהכשרנו" },
];

// The /about page shows the same band plus the founding year (Amir, 2026-12-02:
// one look for the numbers everywhere), so it reuses this component.
const founded = { icon: CalendarDays, value: "2017", label: "שנת הקמה" };

export default function Stats({ withFounded = false }: { withFounded?: boolean }) {
  const items = withFounded ? [founded, ...stats] : stats;
  return (
    <section className="bg-[var(--color-luxury-black)] py-10">
      <div className={`${withFounded ? "max-w-5xl grid-cols-2 md:grid-cols-4 gap-y-8" : "max-w-4xl grid-cols-3"} mx-auto px-4 grid gap-4 md:gap-6`}>
        {items.map(({ icon: Icon, value, label }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="text-center"
          >
            <Icon size={22} className="text-[var(--color-gold)] mx-auto mb-2" />
            <div className="text-3xl font-black text-[var(--color-gold)]">{value}</div>
            <div className="text-xs text-[var(--color-cream)]/40 mt-1">{label}</div>          </motion.div>
        ))}
      </div>
    </section>
  );
}
