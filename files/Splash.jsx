import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import BrandMark from "./components/BrandMark";
import SplashLoader from "./components/SplashLoader";
import "./splash.css";

/**
 * Splash — Module 1
 *
 * Full-screen brand splash. Plays a single orchestrated entrance
 * (logo → wordmark → tagline → loader) and navigates to /login
 * after exactly SPLASH_DURATION_MS. The loader's fill animation
 * shares the same duration constant, so the visual progress and
 * the actual redirect are always in sync.
 */

const SPLASH_DURATION_MS = 3000;

/**
 * Premium cake hero image. Place the asset at public/images/splash-cake-bg.jpg
 * (any high-res bakery shot works). If the image is missing, the layered
 * espresso gradient beneath it keeps the screen on-brand instead of white.
 */
const BG_IMAGE_URL = "/images/splash-cake-bg.jpg";

const container = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.18, delayChildren: 0.25 },
  },
};

const rise = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Splash() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timerId = setTimeout(() => {
      // replace: true — Back button must never return to the splash.
      navigate("/login", { replace: true });
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timerId);
  }, [navigate]);

  return (
    <main
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#150e09]"
      aria-label="SS Cake Factory is loading"
    >
      {/* Layer 1 — cake photograph (gracefully absent if asset missing) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BG_IMAGE_URL})` }}
      />

      {/* Layer 2 — dark overlay: radial vignette + bottom gradient for legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(21,14,9,0.55)_0%,rgba(21,14,9,0.82)_70%,rgba(21,14,9,0.94)_100%)]"
      />

      {/* Layer 3 — centered brand lockup */}
      <motion.div
        className="relative z-10 flex w-full max-w-md flex-col items-center px-6 text-center"
        variants={container}
        initial={prefersReducedMotion ? "visible" : "hidden"}
        animate="visible"
      >
        <motion.div variants={rise}>
          <BrandMark className="h-24 w-24 sm:h-28 sm:w-28" />
        </motion.div>

        <motion.h1
          variants={rise}
          className="font-splash-display mt-6 text-4xl font-semibold tracking-wide text-[#f5ead8] sm:text-5xl"
        >
          SS Cake Factory
        </motion.h1>

        <motion.p
          variants={rise}
          className="font-splash-body mt-3 text-sm font-light uppercase tracking-[0.35em] text-[#cfa85c] sm:text-base"
        >
          Freshly Baked Happiness
        </motion.p>

        <motion.div variants={rise} className="mt-12 w-full max-w-[220px]">
          <SplashLoader durationMs={SPLASH_DURATION_MS} />
        </motion.div>
      </motion.div>
    </main>
  );
}
