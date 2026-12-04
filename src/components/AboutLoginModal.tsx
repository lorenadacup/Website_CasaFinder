import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Home, MapPin, Shield, Zap, Star, SlidersHorizontal, GraduationCap, Building2 } from "lucide-react";

interface AboutLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AboutLoginModal({ isOpen, onClose }: AboutLoginModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      num: "1",
      title: "What is CasaFinder?",
      content: `CasaFinder is a web-based housing directory designed for students, workers, and residents looking for boarding houses and apartments in Gumaca, Quezon.

It was built to help tenants find safe, verified, and affordable housing near local schools such as SLSU, EQC, PIAT, GNHS, and Holy Child College.`
    },
    {
      num: "2",
      title: "Key Features",
      content: `• AI-Powered Matching — Gemini AI scores listings based on your preferences and budget
• Interactive Map — View exact property locations and school distances on a live map
• Smart Filters — Filter by barangay, price range, room type, and gender policy
• Reviews and Ratings — Read and leave reviews with 1–5 star ratings
• School Distance Finder — See distances to nearby schools for every property
• Verified Listings — All properties are reviewed and approved by the admin
• Bilingual Support — Switch between English and Filipino anytime
• Secure Accounts — Password protection, 2FA toggle, and active session tracking`
    },
    {
      num: "3",
      title: "Who is it for?",
      content: `Tenants (Students and Workers)
Browse, search, and filter verified listings. Contact landlords directly via SMS or Messenger. Leave reviews after your stay.

Landlords
Post and manage your property listings. Upload photos, set prices, and pin your location on the map. Wait for admin approval before going live.

Guests
Browse all listings without creating an account. Sign up when you are ready to contact a landlord.`
    },
    {
      num: "4",
      title: "Where is it available?",
      content: `CasaFinder covers properties located in the barangays of Gumaca, Quezon including:

Tabing Dagat, Mabini, Pipisik, Villa Nava, San Diego, Rizal, Bagong Buhay, Peñafrancia, Maunlad, Buensuceso, Rosario, and Progreso.`
    },
    {
      num: "5",
      title: "About the Project",
      content: `CasaFinder was developed as a capstone project by students of Southern Luzon State University (SLSU) Gumaca Campus.

Its goal is to modernize and digitize the process of finding student housing in Gumaca, Quezon — making it faster, safer, and more accessible for everyone.`
    },
  ];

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
          <div className="bg-gradient-to-r from-pink-900 via-indigo-900 to-purple-900 px-4 py-3.5 flex items-center justify-between gap-3 shrink-0 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-500/20 border border-pink-400/30 rounded-xl shrink-0">
                <Home className="h-4 w-4 text-pink-300" />
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">About CasaFinder</h2>
                <p className="text-[10px] text-pink-300">Housing Directory · Gumaca, Quezon</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-pink-300 hover:text-white hover:bg-pink-700/50 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            <p className="text-[10px] text-stone-400 italic">CasaFinder Gumaca · Version 1.0 · 2025</p>

            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
              Your partner in finding safe, verified, and affordable housing in Gumaca, Quezon.
            </p>

            {sections.map((section) => (
              <div key={section.num} className="space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-xs flex items-start gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 text-[10px] font-black shrink-0 mt-0.5">
                    {section.num}
                  </span>
                  {section.title}
                </h3>
                <p className="text-stone-600 dark:text-stone-400 text-[11px] leading-relaxed pl-7 whitespace-pre-line">
                  {section.content}
                </p>
              </div>
            ))}

            <div className="pt-2 border-t border-stone-200 dark:border-stone-700 text-[10px] text-stone-400 text-center">
              © 2025 CasaFinder · Gumaca, Quezon, Philippines
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-95"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
