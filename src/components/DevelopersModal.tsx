import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Users } from "lucide-react";

interface DevelopersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const team = [
  {
    name: "Oliver D. Macarandang",
    role: "Lead Developer",
    initial: "O",
    color: "from-violet-500 to-indigo-600",
    photo: "/oliver.jpg",
  },
  {
    name: "Marinard Kaizier Cañizares",
    role: "Content Management Specialist",
    initial: "M",
    color: "from-pink-500 to-rose-600",
    photo: "/marinard.jpg",
  },
  {
    name: "Lorena G. Dacup",
    role: "UI/UX Auditor / Reviewer",
    initial: "L",
    color: "from-emerald-500 to-teal-600",
    photo: "/lorena.jpg",
  },
  {
    name: "Aliah E. Andal",
    role: "Research & Logistics Coordinator",
    initial: "A",
    color: "from-amber-500 to-orange-600",
    photo: "/aliah.jpg",
  },
];

export default function DevelopersModal({ isOpen, onClose }: DevelopersModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl w-full max-w-lg flex flex-col border border-stone-200 dark:border-stone-800"
          style={{ maxHeight: "90dvh" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-purple-900 px-4 py-3.5 flex items-center justify-between gap-3 shrink-0 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-violet-500/20 border border-violet-400/30 rounded-xl shrink-0">
                <Users className="h-4 w-4 text-violet-300" />
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Developers</h2>
                <p className="text-[10px] text-violet-300">CasaFinder Development Team · SLSU Gumaca</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-violet-300 hover:text-white hover:bg-violet-700/50 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            <p className="text-center text-[11px] text-stone-500 dark:text-stone-400">
              CasaFinder was developed by students of<br />
              <span className="font-bold text-stone-700 dark:text-stone-200">Southern Luzon State University — Gumaca Campus</span>
            </p>

            {/* Team Grid */}
            <div className="grid grid-cols-2 gap-3">
              {team.map((member, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex flex-col items-center text-center p-4 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl gap-2"
                >
                  {/* Avatar */}
                  <div className={`w-16 h-16 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white dark:ring-offset-stone-800 bg-gradient-to-br ${member.color} flex items-center justify-center text-white font-extrabold text-2xl shrink-0`}>
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-full h-full object-cover object-top"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <span>{member.initial}</span>
                    )}
                  </div>

                  {/* Info */}
                  <div>
                    <p className="font-bold text-stone-900 dark:text-stone-100 text-xs leading-tight">{member.name}</p>
                    <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r ${member.color} text-white`}>
                      {member.role}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-200 dark:border-stone-700 text-[10px] text-stone-400 text-center">
              © 2026 CasaFinder · Gumaca, Quezon, Philippines
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-95"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
