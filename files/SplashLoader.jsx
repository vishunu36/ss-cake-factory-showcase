import { motion, useReducedMotion } from "framer-motion";

/**
 * SplashLoader — a hairline gold line that fills over `durationMs`.
 *
 * The signature detail of the splash: the animation IS the timer.
 * The parent passes the same duration it uses for navigation, so
 * the line completing and the redirect firing always coincide —
 * honest progress, not a decorative spinner.
 *
 * Respects prefers-reduced-motion by swapping the animation for a
 * static label.
 */
export default function SplashLoader({ durationMs = 3000 }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <p
        role="status"
        className="font-splash-body text-xs font-light tracking-[0.25em] text-[#f5ead8]/60 uppercase"
      >
        Preparing your bakery…
      </p>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label="Loading SS Cake Factory"
      className="relative h-px w-full overflow-hidden bg-[#f5ead8]/15"
    >
      <motion.div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#cfa85c]/40 via-[#cfa85c] to-[#f0d9a8]"
        initial={{ width: "0%" }}
        animate={{ width: "100%" }}
        transition={{ duration: durationMs / 1000, ease: "linear" }}
      />
    </div>
  );
}
