import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";
import logo from "figma:asset/c7c85b4e581e7a930f675c7942879f1b276d470f.png";

export function Home() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-black dark:text-white transition-colors duration-300">
      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="fixed top-0 inset-x-0 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-xl z-50 border-b border-neutral-200 dark:border-neutral-800 transition-colors duration-300"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-16">
          {/* Top row - Logo centered, Dark mode toggle on right */}
          <div className="h-16 sm:h-20 flex items-center justify-between">
            {/* Spacer for balance on desktop */}
            <div className="w-6 sm:w-24" />
            
            {/* Centered Logo */}
            <div className="flex items-center gap-2 sm:gap-3 absolute left-1/2 -translate-x-1/2">
              <span className="font-bold tracking-tight text-lg sm:text-2xl lg:text-[32px]">TriVision Sort</span>
            </div>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-400" />
              ) : (
                <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-600" />
              )}
            </button>
          </div>

          {/* Bottom row - Auth buttons */}
          
        </div>
      </motion.nav>

      {/* Hero Section */}
      <main className="pt-32 sm:pt-40 lg:pt-52 pb-24 sm:pb-32 px-4 sm:px-6 lg:px-16 max-w-[1400px] mx-auto">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-4xl mx-auto text-center mb-32 sm:mb-40 lg:mb-48"
        >
          {/* Badge */}
          

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-light tracking-tight leading-[0.95] mb-6 sm:mb-8">
            Waste sorted.
            <br />
            <span className="font-normal">Instantly.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg lg:text-xl text-neutral-600 dark:text-neutral-400 font-light max-w-2xl mx-auto mb-10 sm:mb-12 leading-relaxed px-4">
            AI classification for dry, wet, and e-waste.
            <br />
            Location tagged. Action ready.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4">
            <Link
              to="/auth"
              state={{ isLogin: false }}
              className="group inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-black dark:bg-white text-white dark:text-black rounded-full hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all text-sm w-full sm:w-auto justify-center"
            >
              Start now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/auth"
              state={{ isLogin: true }}
              className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 border border-neutral-300 dark:border-neutral-700 text-black dark:text-white rounded-full hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm w-full sm:w-auto justify-center"
            >
              Sign in
            </Link>
          </div>
        </motion.section>

        {/* Visual Section - Simple Grid */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-32 sm:mb-40 lg:mb-48"
        >
          
        </motion.section>

        {/* How it works */}
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto mb-32 sm:mb-40 lg:mb-48"
        >
          <div className="text-center mb-16 sm:mb-20 lg:mb-24">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight mb-4">Three steps</h2>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm sm:text-base">Simple. Fast. Accurate.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-12 sm:gap-12 lg:gap-12">
            {[
              {
                num: "01",
                title: "Capture",
                desc: "Upload or scan waste image",
              },
              {
                num: "02",
                title: "Classify",
                desc: "AI identifies waste category",
              },
              {
                num: "03",
                title: "Report",
                desc: "Location tagged for collection",
              },
            ].map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-4xl sm:text-5xl font-light text-neutral-300 dark:text-neutral-700">{step.num}</span>
                  <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                </div>
                <h3 className="text-xl sm:text-2xl font-normal tracking-tight">{step.title}</h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto text-center py-16 sm:py-20 lg:py-24 border-t border-neutral-200 dark:border-neutral-800"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight mb-4 sm:mb-6">
            Ready to start?
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mb-8 sm:mb-10 text-sm sm:text-base px-4">
            Join the movement for smarter waste management
          </p>
          <Link
            to="/auth"
            state={{ isLogin: false }}
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-black dark:bg-white text-white dark:text-black rounded-full hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all text-sm"
          >
            Create account
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 py-6 sm:py-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          
        </div>
      </footer>

      {/* Floating Auth Buttons */}
      
    </div>
  );
}