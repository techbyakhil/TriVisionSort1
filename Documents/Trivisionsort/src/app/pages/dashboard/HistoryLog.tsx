import { motion } from "motion/react";
import { History, Search, Filter } from "lucide-react";
import { Link } from "react-router";

export function HistoryLog() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-12 sm:space-y-16 min-h-full flex flex-col"
    >
      {/* Header */}
      <header className="pb-6 sm:pb-8 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 sm:gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight mb-2">History</h1>
            <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm">Review past classifications</p>
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search"
                className="pl-9 pr-4 py-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-sm focus:border-black dark:focus:border-white focus:outline-none w-full sm:w-48 transition-all"
              />
            </div>
            <button className="p-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:border-black dark:hover:border-white transition-all">
              <Filter className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Empty State */}
      <div className="flex-1 flex items-center justify-center py-8 sm:py-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center max-w-md w-full"
        >
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center mb-4 sm:mb-6">
            <History className="w-5 h-5 sm:w-6 sm:h-6 text-neutral-400" />
          </div>
          <h3 className="text-base sm:text-lg font-light tracking-tight mb-2">No history</h3>
          <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed mb-6 sm:mb-8 max-w-sm">
            Your waste classification logs will appear here once you start scanning or uploading
          </p>
          <Link
            to="/dashboard"
            className="px-5 sm:px-6 py-2 sm:py-2.5 bg-black dark:bg-white text-white dark:text-black rounded-lg text-xs sm:text-sm hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
          >
            Go to dashboard
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
}