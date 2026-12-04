import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Shield } from "lucide-react";

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
  if (!isOpen) return null;

  const sections = [
    {
      num: "1",
      title: "Information We Collect",
      content: `CasaFinder collects the following information when you register and use the platform:

Tenant Accounts:
• Full Name
• Age and Gender
• Email Address or Mobile Number
• School or Workplace
• Current Address
• Facebook Name and Profile Link
• Profile Photo (Avatar)
• Rental Preferences (Budget, Preferred Location, Move-in Date, Pets)

Landlord Accounts:
• Full Name and Gender
• Email Address or Mobile Number
• Facebook Name and Profile Link
• Business or Property Name
• Barangay Location
• Mayor's Permit Number
• Years of Operation
• Profile Photo (Avatar)

All Users:
• Username and Password (encrypted)
• Reviews and Comments posted on listings
• Session data stored locally on your device`
    },
    {
      num: "2",
      title: "How We Use Your Information",
      content: `The information collected is used for the following purposes:

• To create and manage your CasaFinder account
• To display your profile to other users (landlords and tenants)
• To allow landlords to post and manage property listings
• To allow tenants to contact landlords via SMS or Messenger
• To send OTP verification codes via email during sign-up
• To help the admin verify and approve landlord accounts
• To improve the overall experience of the platform`
    },
    {
      num: "3",
      title: "Data Storage and Security",
      content: `Your data is stored securely using the following services:

• Supabase — a secure cloud database that stores user accounts and property listings
• localStorage — your session and preferences are saved locally on your device

We take reasonable measures to protect your personal information from unauthorized access, loss, or misuse. However, no system is completely secure, and we cannot guarantee absolute security.`
    },
    {
      num: "4",
      title: "Third-Party Services",
      content: `CasaFinder uses the following third-party services:

• Supabase (supabase.com) — database and user management
• EmailJS (emailjs.com) — sending OTP verification emails
• Leaflet / OpenStreetMap — interactive property location maps
• Google Fonts — typography and design
• Vercel — website hosting and deployment

These services may collect limited technical data such as IP addresses and browser information as part of their standard operation. We do not control how these services handle their data.`
    },
    {
      num: "5",
      title: "Sharing of Information",
      content: `CasaFinder does not sell, trade, or rent your personal information to third parties.

Your information may be visible to other users in the following ways:
• Your name, avatar, and profile details are visible to other logged-in users
• Landlord contact numbers and Facebook links are visible to tenants in property listings
• Reviews and comments you post are publicly visible on listings

Your information will never be shared with external companies for marketing purposes.`
    },
    {
      num: "6",
      title: "Your Rights",
      content: `As a CasaFinder user, you have the following rights:

• Right to Access — You can view your personal information in your profile settings
• Right to Edit — You can update your profile information at any time
• Right to Delete — You can delete your account from the Settings tab in your profile
• Right to Withdraw — You may stop using the platform at any time

Note: Reviews and comments posted on listings will remain on the platform even after account deletion, as they are attached to property records and not user accounts.`
    },
    {
      num: "7",
      title: "Cookies and Local Storage",
      content: `CasaFinder uses your browser's localStorage to store:

• Your login session so you stay logged in between visits
• Your app preferences such as language (English or Filipino) and theme (Light or Dark)
• A cache of property listings for faster loading

No traditional browser cookies are used for tracking or advertising purposes.`
    },
    {
      num: "8",
      title: "Changes to This Policy",
      content: `This Privacy Policy may be updated from time to time to reflect changes in the platform. Continued use of CasaFinder after any changes means you accept the updated policy.

The date of the last update is shown at the top of this document.`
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
          <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 px-4 py-3.5 flex items-center justify-between gap-3 shrink-0 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 border border-blue-400/30 rounded-xl shrink-0">
                <Shield className="h-4 w-4 text-blue-300" />
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Privacy Policy</h2>
                <p className="text-[10px] text-blue-300">CasaFinder Gumaca — Data & Privacy</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-blue-300 hover:text-white hover:bg-blue-700/50 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            <p className="text-[10px] text-stone-400 italic">Last updated: April 2026</p>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
              CasaFinder is committed to protecting your privacy. This policy explains what information we collect, how we use it, and your rights as a user of the platform.
            </p>

            {sections.map((section) => (
              <div key={section.num} className="space-y-1">
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-xs flex items-start gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-black shrink-0 mt-0.5">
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
              © 2026 CasaFinder · Gumaca, Quezon, Philippines
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50 shrink-0 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-95"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
