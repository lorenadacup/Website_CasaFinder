import React, { useState, useMemo, useEffect } from "react";
import emailjs from "@emailjs/browser";
import { Property } from "./data/properties";
import { studentDemoProperties } from "./data/studentDemos";
import PropertyCard from "./components/PropertyCard";
import PropertySkeleton from "./components/PropertySkeleton";
import TermsModal from "./components/TermsModal";
import PrivacyPolicyModal from "./components/PrivacyPolicyModal";
import AboutLoginModal from "./components/AboutLoginModal";
import DevelopersModal from "./components/DevelopersModal";
import PropertyModal from "./components/PropertyModal";
import TenantProfileModal from "./components/TenantProfileModal";
import LandlordAdminProfileModal from "./components/LandlordAdminProfileModal";
import LandlordProfileModal from "./components/LandlordProfileModal";
import AboutModal from "./components/AboutModal";
import {
  getAllUsers, createUser, updateUser, upsertUser, deleteUser,
  getAllProperties, upsertProperty, deleteProperty,
  updatePropertyApproval, updatePropertyReviews, updateAvailableSlots,
  subscribeToProperties, subscribeToUsers,
} from "./utils/db";
import NeighborhoodMap from "./components/NeighborhoodMap";
import { PostingLocationMap, getNeighborhoodDefaultLatLng } from "./components/PostingLocationMap";
import { normalizeBarangayId, loadBarangayPolygons } from "./components/BarangayBoundarySystem";
import LoadingSpinner, { LoadingOverlay, CardSkeleton } from "./components/LoadingSpinner";
import AppNotification, { type NotifOptions } from "./components/AppNotification";
import NavInfoModal, { type NavInfoSection } from "./components/NavInfoModal";
import { getTranslation, Language } from "./utils/translations";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  Home,
  MapPin,
  X,
  Plus,
  Camera,
  Trash2,
  Check,
  Loader2,
  LogOut,
  User,
  UserCog,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Building,
  Users,
  Mail,
  Phone,
  Upload,
  Bell,
  Save,
  GraduationCap,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Info,
  Award,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  KeyRound,
  ArrowLeft,
  Sun,
  Moon,
  Globe,
  Smartphone,
  Laptop,
  Fingerprint,
  AlertTriangle,
  Facebook,
  PhoneCall,
  MoreVertical
} from "lucide-react";

// Pre-defined room image presets to make listings look beautiful instantly
const IMAGE_PRESETS = [
  {
    url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    label: "Cozy Bedspace"
  },
  {
    url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80",
    label: "Student Dormitory Room"
  },
  {
    url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
    label: "Shared Room / Study Space"
  },
  {
    url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
    label: "Modern Studio Apartment"
  }
];

// Pre-defined student-friendly amenities/features
const AMENITY_PRESETS = [
  "Wi-Fi / Internet",
  "Aircon",
  "Electric Fan",
  "Study Desk & Chair",
  "Cooking Allowed / Kitchen",
  "Private Bathroom",
  "Shared Bathroom",
  "Bed & Mattress Included",
  "Cabinet / Wardrobe",
  "Submetered Electricity",
  "Free / Submetered Water",
  "Laundry / Washing Area",
  "CCTV Security & Gated",
  "No Curfew (24/7 Access)",
  "Drinking Water Station",
  "Refrigerator Access",
  "Motorcycle Parking"
];

// Complete Gumaca Barangays List
const GUMACA_BARANGAYS = [
  "Barangay Tabing Dagat",
  "Barangay Villa Nava",
  "Barangay Peñafrancia",
  "Barangay Pipisik",
  "Barangay San Diego",
  "Barangay Rizal",
  "Barangay Bagong Buhay",
  "Barangay Mabini",
  "Barangay Maunlad",
  "Barangay Buensuceso",
  "Barangay Progreso Purok 1",
  "Barangay Rosario"
];

// Active device session record
interface ActiveSession {
  id: number;
  device: string;
  location: string;
  ip: string;
  time: string;
  current: boolean;
}

const DEFAULT_DEMO_USERS = [
  { name: "Juan Dela Cruz", username: "juan.student", role: "student" as const, password: "123", email: "juan.delacruz@gmail.com", mobile: "09171234567", facebook: "https://facebook.com/juan.delacruz", school: "SLSU Gumaca Campus", bio: "Tenant & College Student looking for room near SLSU Campus", address: "Brgy. Mabini, Gumaca, Quezon", emergencyContact: "Maria Dela Cruz (09181112222)", avatar: "🎓", permitNo: "", permitFile: "", permitStatus: "", accountStatus: "approved" as const },
  { name: "Aling Nena", username: "nena.landlord", role: "landlord" as const, password: "123", email: "alingnena.housing@gmail.com", mobile: "09987654321", facebook: "https://facebook.com/alingnena.housing", school: "Nena's Student & Worker Residences", bio: "Owner of Nena's Student & Worker Residences in Brgy. Tabing Dagat, Gumaca. Providing clean and safe lodgings for tenants since 2018.", address: "Brgy. Tabing Dagat, Gumaca, Quezon", emergencyContact: "Barangay Office (042-311-1234)", avatar: "🏠", permitNo: "2026-0881", permitFile: "Mayors_Permit_2026.pdf", permitStatus: "Verified", accountStatus: "approved" as const },
  { name: "Gumaca LGU Housing Admin", username: "gumaca.admin", role: "admin" as const, password: "Gum@c4#LGU_2026$", email: "admin.housing@gumaca.gov.ph", mobile: "09190008888", facebook: "https://facebook.com/gumaca.lgu", school: "Municipal Housing Regulatory Office", bio: "Authorized Municipal Housing Regulatory Officer for Gumaca, Quezon. Overseeing safety compliance, mayor's permits, and student dorm welfare.", address: "Municipal Hall, Brgy. San Diego, Gumaca, Quezon", emergencyContact: "Mayor's Office (042-311-9999)", avatar: "🛡️", permitNo: "SYS-ADMIN-01", permitFile: "LGU_System_Auth.pdf", permitStatus: "System Admin", accountStatus: "approved" as const },
  { name: "Campus Housing Officer", username: "campus.admin", role: "admin" as const, password: "C@mpus#SL5U_2026$", email: "housing.officer@slsu.edu.ph", mobile: "09190007777", facebook: "https://facebook.com/slsu.gumaca.housing", school: "SLSU & EQC Student Affairs Office", bio: "Official Student Housing Coordinator for SLSU & Eastern Quezon College. Verifying accreditation and safety for student lodgings.", address: "SLSU Campus, Brgy. Mabini, Gumaca, Quezon", emergencyContact: "Campus Security (042-311-8888)", avatar: "👑", permitNo: "SYS-ADMIN-02", permitFile: "SLSU_Officer_Auth.pdf", permitStatus: "System Admin", accountStatus: "approved" as const }
];

export default function App() {
  // ── Notification system ──────────────────────────────────────────────────
  const [activeNotif, setActiveNotif] = useState<NotifOptions | null>(null);
  const showNotif = (opts: NotifOptions) => setActiveNotif(opts);

  const [navInfoSection, setNavInfoSection] = useState<NavInfoSection>(null);

  // Terms & Conditions — now just a viewable modal, no forced acceptance
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showAboutLoginModal, setShowAboutLoginModal] = useState(false);
  const [showDevelopersModal, setShowDevelopersModal] = useState(false);

  // Loading and Authentication States
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [authMode, setAuthMode] = useState<"login" | "signup" | "forgot" | "adminLogin">("login");

  const [registeredUsers, setRegisteredUsers] = useState<{ name: string; username: string; role: "student" | "landlord" | "admin"; password?: string; email?: string; mobile?: string; school?: string; bio?: string; address?: string; emergencyContact?: string; avatar?: string; facebook?: string; facebookLink?: string; permitNo?: string; permitFile?: string; permitStatus?: string; accountStatus?: "pending" | "approved" | "rejected"; rejectionReason?: string; age?: string; gender?: string; occupation?: string; prefLocation?: string; prefType?: string; budgetMin?: string; budgetMax?: string; occupants?: string; moveIn?: string; stayDuration?: string; pets?: string; smoking?: string; businessName?: string; yearsOperation?: string; }[]>(() => {
    // Load from localStorage cache immediately
    try {
      const cached = localStorage.getItem("casafinder_users_cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_DEMO_USERS;
  });

  const [userSession, setUserSession] = useState<{ role: "student" | "landlord" | "admin" | "guest"; name: string; username: string; avatar?: string } | null>(() => {
    // Restore session immediately from localStorage — will be validated against Supabase after load
    const saved = localStorage.getItem("casafinder_user_session");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.username) {
          const dedicatedAvatar = localStorage.getItem(`casafinder_avatar_${parsed.username}`);
          return { ...parsed, avatar: dedicatedAvatar || parsed.avatar };
        }
      } catch {}
    }
    return null;
  });

  // Login Form States
  const [loginRole, setLoginRole] = useState<"student" | "landlord" | "admin">("student");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [loginError, setLoginError] = useState("");

  // Signup Email Verification OTP States
  const [signupOtpSent, setSignupOtpSent] = useState(false);
  const [signupOtpCode, setSignupOtpCode] = useState("");
  const [signupOtpEntered, setSignupOtpEntered] = useState("");
  const [signupOtpSending, setSignupOtpSending] = useState(false);
  const [signupPendingUser, setSignupPendingUser] = useState<any>(null);

  // Forgot Password States
  const [forgotQuery, setForgotQuery] = useState("");
  const [forgotFoundUser, setForgotFoundUser] = useState<{ name: string; username: string; role: "student" | "landlord" | "admin"; password?: string; email?: string; mobile?: string; facebook?: string; school?: string; bio?: string; address?: string; emergencyContact?: string; avatar?: string; permitNo?: string; permitFile?: string; permitStatus?: string } | null>(null);
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtpCode, setForgotOtpCode] = useState("");
  const [forgotOtpEntered, setForgotOtpEntered] = useState("");
  const [forgotOtpVerified, setForgotOtpVerified] = useState(false);
  const [forgotOtpSending, setForgotOtpSending] = useState(false);
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [forgotSuccessMsg, setForgotSuccessMsg] = useState("");

  // Welcome / Onboarding Modal States
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [onboardingSlide, setOnboardingSlide] = useState(0);
  const [onboardingName, setOnboardingName] = useState("");
  const [onboardingMobile, setOnboardingMobile] = useState("");
  const [onboardingAddress, setOnboardingAddress] = useState("");
  const [onboardingEmergencyContact, setOnboardingEmergencyContact] = useState("");
  const [onboardingAvatar, setOnboardingAvatar] = useState("");
  const [onboardingSchool, setOnboardingSchool] = useState("");
  const [onboardingBio, setOnboardingBio] = useState("");
  const [onboardingFacebook, setOnboardingFacebook] = useState("");
  // Tenant-specific onboarding fields
  const [onboardingAge, setOnboardingAge] = useState("");
  const [onboardingGender, setOnboardingGender] = useState("");
  const [onboardingOccupation, setOnboardingOccupation] = useState("");
  const [onboardingPrefLocation, setOnboardingPrefLocation] = useState("");
  const [onboardingPrefType, setOnboardingPrefType] = useState("");
  const [onboardingBudgetMin, setOnboardingBudgetMin] = useState("");
  const [onboardingBudgetMax, setOnboardingBudgetMax] = useState("");
  const [onboardingOccupants, setOnboardingOccupants] = useState("1");
  const [onboardingMoveIn, setOnboardingMoveIn] = useState("");
  const [onboardingStayDuration, setOnboardingStayDuration] = useState("");
  const [onboardingPets, setOnboardingPets] = useState<"yes" | "no" | "">("");
  const [onboardingSmoking, setOnboardingSmoking] = useState<"yes" | "no" | "">("");
  // Landlord-specific onboarding fields
  const [onboardingBusinessName, setOnboardingBusinessName] = useState("");
  const [onboardingYearsOperation, setOnboardingYearsOperation] = useState("");
  const [onboardingLandlordGender, setOnboardingLandlordGender] = useState("");
  const [onboardingLandlordFacebook, setOnboardingLandlordFacebook] = useState("");
  const [onboardingLandlordFacebookLink, setOnboardingLandlordFacebookLink] = useState("");
  const [onboardingLandlordBarangay, setOnboardingLandlordBarangay] = useState("");
  const [onboardingLandlordPermitNo, setOnboardingLandlordPermitNo] = useState("");

  // Profile & Settings Modal & Dropdown Menu State
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showProfileMoreMenu, setShowProfileMoreMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [profileTab, setProfileTab] = useState<"profile" | "settings" | "notifications" | "menu">("profile");
  const [profileEditName, setProfileEditName] = useState("");
  const [profileEditEmail, setProfileEditEmail] = useState("");
  const [profileEditMobile, setProfileEditMobile] = useState("");
  const [profileEditAddress, setProfileEditAddress] = useState("");
  const [profileEditEmergencyContact, setProfileEditEmergencyContact] = useState("");
  const [profileEditAvatar, setProfileEditAvatar] = useState("");
  const [profileEditFacebook, setProfileEditFacebook] = useState("");
  const [profileEditFacebookLink, setProfileEditFacebookLink] = useState("");
  const [profileEditSchool, setProfileEditSchool] = useState("");
  const [profileEditBio, setProfileEditBio] = useState("");
  const [profileEditPermitNo, setProfileEditPermitNo] = useState("");
  const [profileEditPermitFile, setProfileEditPermitFile] = useState("");
  const [profileEditPermitStatus, setProfileEditPermitStatus] = useState("Verified");
  // Tenant rental preference edit states
  const [profileEditAge, setProfileEditAge] = useState("");
  const [profileEditGender, setProfileEditGender] = useState("");
  const [profileEditOccupation, setProfileEditOccupation] = useState("");
  const [profileEditPrefLocation, setProfileEditPrefLocation] = useState("");
  const [profileEditPrefType, setProfileEditPrefType] = useState("");
  const [profileEditBudgetMin, setProfileEditBudgetMin] = useState("");
  const [profileEditBudgetMax, setProfileEditBudgetMax] = useState("");
  const [profileEditOccupants, setProfileEditOccupants] = useState("1");
  const [profileEditMoveIn, setProfileEditMoveIn] = useState("");
  const [profileEditStayDuration, setProfileEditStayDuration] = useState("");
  const [profileEditPets, setProfileEditPets] = useState("");
  const [profileEditSmoking, setProfileEditSmoking] = useState("");
  // Tenant public profile modal
  const [tenantProfileUser, setTenantProfileUser] = useState<typeof registeredUsers[0] | null>(null);
  // Admin landlord profile modal
  const [adminViewLandlord, setAdminViewLandlord] = useState<typeof registeredUsers[0] | null>(null);
  const [profileEditPassword, setProfileEditPassword] = useState("");
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [profileCurrentPassword, setProfileCurrentPassword] = useState("");
  const [showProfileCurrentPassword, setShowProfileCurrentPassword] = useState(false);
  const [profileConfirmPassword, setProfileConfirmPassword] = useState("");
  const [showProfileConfirmPassword, setShowProfileConfirmPassword] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(() => {
    return localStorage.getItem("casafinder_2fa") === "true";
  });
  const [securityPin, setSecurityPin] = useState(() => {
    return localStorage.getItem("casafinder_pin") || "1234";
  });
  const [showSecurityPin, setShowSecurityPin] = useState(false);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>(() => {
    const saved = localStorage.getItem("casafinder_active_sessions");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    // Dynamically detect user's current real device/browser
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    let browser = "Web Browser";
    if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("SamsungBrowser")) browser = "Samsung Internet";
    else if (ua.includes("Opera") || ua.includes("OPR")) browser = "Opera";
    else if (ua.includes("Edge") || ua.includes("Edg")) browser = "Edge";
    else if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari")) browser = "Safari";

    let os = "Desktop";
    if (/Android/i.test(ua)) os = "Android Mobile";
    else if (/iPhone|iPad|iPod/i.test(ua)) os = "iPhone / iOS";
    else if (/Windows/i.test(ua)) os = "Windows PC";
    else if (/Macintosh|Mac OS X/i.test(ua)) os = "Mac Desktop";
    else if (/Linux/i.test(ua)) os = "Linux PC";

    const realDevice = `${browser} / ${os}`;

    return [
      { id: 1, device: realDevice, location: "Gumaca, Quezon (Current)", ip: "Current Connection", time: "Active Now", current: true }
    ];
  });
  const [securityMsg, setSecurityMsg] = useState("");
  const [securityErrorMsg, setSecurityErrorMsg] = useState("");
  const [prefEmailNotifications, setPrefEmailNotifications] = useState(() => {
    const saved = localStorage.getItem("casafinder_pref_email");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [prefSmsAlerts, setPrefSmsAlerts] = useState(() => {
    const saved = localStorage.getItem("casafinder_pref_sms");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [prefAutoShowMap, setPrefAutoShowMap] = useState(() => {
    const saved = localStorage.getItem("casafinder_pref_map");
    return saved !== null ? JSON.parse(saved) : false;
  });
  const [prefLanguage, setPrefLanguage] = useState<"tagalog" | "english">(() => {
    return (localStorage.getItem("casafinder_pref_language") as "tagalog" | "english") || "english";
  });
  const [prefTheme, setPrefTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("casafinder_pref_theme") as "light" | "dark") || "light";
  });
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [mobileMapTab, setMobileMapTab] = useState<"map" | "list">("map");

  // Admin & Landlord Approval States
  const [adminTabFilter, setAdminTabFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [adminView, setAdminView] = useState<"listings" | "accounts" | "analytics" | "activitylog">("listings");
  const [showLandlordPendingOnly, setShowLandlordPendingOnly] = useState(false);
  const [adminAccountRoleFilter, setAdminAccountRoleFilter] = useState<"all" | "student" | "landlord" | "admin">("all");
  const [adminAccountStatusFilter, setAdminAccountStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [showLandlordBoard, setShowLandlordBoard] = useState(typeof window !== 'undefined' ? window.innerWidth >= 640 : true);
  // Bulk selection for landlord accounts
  const [selectedLandlords, setSelectedLandlords] = useState<string[]>([]);
  // Activity log
  const [activityLog, setActivityLog] = useState<{ id: string; action: string; target: string; actor: string; timestamp: string; type: "approve" | "reject" | "seed" | "clear" | "delete" }[]>(() => {
    const saved = localStorage.getItem("casafinder_activity_log");
    if (saved) { try { return JSON.parse(saved); } catch { return []; } }
    return [];
  });

  useEffect(() => {
    if (prefTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("casafinder_pref_theme", prefTheme);
  }, [prefTheme]);

  useEffect(() => {
    localStorage.setItem("casafinder_pref_language", prefLanguage);
  }, [prefLanguage]);

  useEffect(() => {
    localStorage.setItem("casafinder_pref_email", JSON.stringify(prefEmailNotifications));
  }, [prefEmailNotifications]);

  useEffect(() => {
    localStorage.setItem("casafinder_pref_sms", JSON.stringify(prefSmsAlerts));
  }, [prefSmsAlerts]);

  useEffect(() => {
    localStorage.setItem("casafinder_pref_map", JSON.stringify(prefAutoShowMap));
  }, [prefAutoShowMap]);

  // Persist activity log
  useEffect(() => {
    localStorage.setItem("casafinder_activity_log", JSON.stringify(activityLog));
  }, [activityLog]);

  // Helper: add activity log entry
  const logActivity = (action: string, target: string, type: "approve" | "reject" | "seed" | "clear" | "delete") => {
    const entry = {
      id: "log-" + Date.now(),
      action,
      target,
      actor: userSession?.name || "Admin",
      timestamp: new Date().toLocaleString("en-PH", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      type
    };
    setActivityLog(prev => [entry, ...prev].slice(0, 100));
  };

  // Translation helper based on preferred language
  const t = (key: Parameters<typeof getTranslation>[1]) => getTranslation(prefLanguage, key);

  // Application State - loaded from cache first, then Supabase
  const [propertiesList, setPropertiesList] = useState<Property[]>(() => {
    // Load from localStorage cache immediately for instant display
    try {
      const cached = localStorage.getItem("casafinder_properties_cache");
      if (cached) return JSON.parse(cached) as Property[];
    } catch {}
    return [];
  });
  const [usersLoaded, setUsersLoaded] = useState(false);

  useEffect(() => {
    // Fetch fresh from Supabase in background
    getAllProperties().then(fresh => {
      setPropertiesList(fresh);
      // Update cache
      try { localStorage.setItem("casafinder_properties_cache", JSON.stringify(fresh)); } catch {}
    }).catch(console.error);
    const unsub = subscribeToProperties((updater) => {
      setPropertiesList(updater);
      // Keep cache in sync on realtime updates
      setPropertiesList(latest => {
        try { localStorage.setItem("casafinder_properties_cache", JSON.stringify(latest)); } catch {}
        return latest;
      });
    });
    return () => { unsub(); };
  }, []);

  useEffect(() => {
    getAllUsers().then(async (users) => {
      if (users.length === 0) {
        for (const u of DEFAULT_DEMO_USERS) {
          await upsertUser(u).catch(console.error);
        }
        setRegisteredUsers(DEFAULT_DEMO_USERS);
        try { localStorage.setItem("casafinder_users_cache", JSON.stringify(DEFAULT_DEMO_USERS)); } catch {}
      } else {
        setRegisteredUsers(users as any);
        try { localStorage.setItem("casafinder_users_cache", JSON.stringify(users)); } catch {}
      }
      // Restore session only if user still exists in Supabase
      const savedSession = localStorage.getItem("casafinder_user_session");
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          if (parsed?.username) {
            if (parsed.username === "guest") {
              setUserSession(parsed);
            } else {
              const stillExists = (users as any[]).find((u: any) => u.username === parsed.username);
              if (stillExists) {
                const dedicatedAvatar = localStorage.getItem(`casafinder_avatar_${parsed.username}`);
                setUserSession({
                  ...parsed,
                  name: stillExists.name || parsed.name,
                  avatar: dedicatedAvatar || stillExists.avatar || parsed.avatar
                });
              } else {
                // User was deleted — clear session
                localStorage.removeItem("casafinder_user_session");
              }
            }
          }
        } catch {}
      }
      setUsersLoaded(true);
    }).catch((err) => {
      console.error(err);
      setRegisteredUsers(DEFAULT_DEMO_USERS);
      setUsersLoaded(true);
    });
    const unsub = subscribeToUsers((updater) => setRegisteredUsers(updater));
    return () => { unsub(); };
  }, []);

  // Bug 4 fix: keep a ref in sync with propertiesList to avoid stale closure in approval handlers
  const propertiesRef = React.useRef(propertiesList);
  useEffect(() => { propertiesRef.current = propertiesList; }, [propertiesList]);

  // Real-time sign-out: if current user's account was deleted from another device
  useEffect(() => {
    if (!userSession || userSession.role === "guest" || !usersLoaded) return;
    const stillExists = registeredUsers.find((u: any) => u.username === userSession.username);
    if (!stillExists) {
      localStorage.removeItem("casafinder_user_session");
      setUserSession(null);
      setShowProfileModal(false);
    }
  }, [registeredUsers, usersLoaded]);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [detailModalProperty, setDetailModalProperty] = useState<Property | null>(null);
  const [showMapPage, setShowMapPage] = useState(false);

  // Homeowner Add Property Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState<number | "">("");
  const [newType, setNewType] = useState<"Boarding House" | "Apartment" | "Others">("Boarding House");
  const [newBeds, setNewBeds] = useState(1);
  const [newBaths, setNewBaths] = useState(1);
  const [newSqft, setNewSqft] = useState(15);
  const [newAddress, setNewAddress] = useState("");
  const [newNeighborhood, setNewNeighborhood] = useState("Barangay Tabing Dagat");
  const [newDescription, setNewDescription] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageUrls, setNewImageUrls] = useState<string[]>([]); // Multiple images support
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isCustomUpload, setIsCustomUpload] = useState(false);
  const [newSelectedAmenities, setNewSelectedAmenities] = useState<string[]>([]);
  const [newParking, setNewParking] = useState("No Parking");
  const [newCooling, setNewCooling] = useState("Electric Fan");
  const [newGenderPolicy, setNewGenderPolicy] = useState<"Both" | "Girls Only" | "Boys Only">("Both");
  const [newCustomLat, setNewCustomLat] = useState<number | null>(null);
  const [newCustomLng, setNewCustomLng] = useState<number | null>(null);
  const [isPinCustomized, setIsPinCustomized] = useState(false);

  // Landlord Profile Modal State
  const [landlordProfileProperty, setLandlordProfileProperty] = useState<Property | null>(null);

  // Selected School Filter for Map Route Line
  const [selectedSchoolIdForMap, setSelectedSchoolIdForMap] = useState<string>("none");

  const handleViewOnMap = (prop: Property, schoolId?: string) => {
    setSelectedProperty(prop);
    setSelectedSchoolIdForMap(schoolId || "none");
    setShowMapPage(true);
    setMobileMapTab("map");
  };

  // Search Option Inputs State (User's selections before clicking Search)
  const [isMobileSearchExpanded, setIsMobileSearchExpanded] = useState(false);
  const [boardingHouseSearchQuery, setBoardingHouseSearchQuery] = useState("");
  const [barangaySearchQuery, setBarangaySearchQuery] = useState("");
  const [barangayInput, setBarangayInput] = useState("All");
  const [typeInput, setTypeInput] = useState("All");
  const [priceInput, setPriceInput] = useState("All");
  const [amenityGenderInput, setAmenityGenderInput] = useState<"All" | "Both" | "Girls Only" | "Boys Only">("All");

  // Active filter states (only applied when clicking the Search button)
  const [activeBarangay, setActiveBarangay] = useState("All");
  const [activeType, setActiveType] = useState("All");
  const [activePriceRange, setActivePriceRange] = useState("All");
  const [activeSortBy, setActiveSortBy] = useState<"price_desc" | "price_asc" | "top_rated" | "most_reviewed">("price_desc");
  const [activeAmenityGender, setActiveAmenityGender] = useState<"All" | "Both" | "Girls Only" | "Boys Only">("All");

  // Loading States for UX Improvements
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Simulate startup loading screen with dynamic progress
  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 8) + 4;
      if (currentProgress >= 100) {
        currentProgress = 100;
        setLoadingProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setIsLoading(false);
        }, 400);
      } else {
        setLoadingProgress(currentProgress);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // Persist user session
  useEffect(() => {
    if (userSession) {
      localStorage.setItem("casafinder_user_session", JSON.stringify(userSession));
    } else {
      localStorage.removeItem("casafinder_user_session");
    }
  }, [userSession]);


  // (Properties are already persisted by the useEffect above — no duplicate here)

  // Prevent background scrolling when any modal (Welcome slides onboarding, Auth, Profile, About, Add Listing, Property details) is open
  useEffect(() => {
    const isAnyModalOpen = Boolean(
      !userSession ||
      showOnboardingModal ||
      showProfileModal ||
      showAboutModal ||
      showAddModal ||
      detailModalProperty ||
      landlordProfileProperty
    );

    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [userSession, showOnboardingModal, showProfileModal, showAboutModal, showAddModal, detailModalProperty, landlordProfileProperty]);

  // Landlord tool: Seed beautiful student-friendly Gumaca listings
  const handleSeedListings = () => {
    setPropertiesList([...studentDemoProperties]);
    studentDemoProperties.forEach(p => upsertProperty(p).catch(console.error));
    logActivity("Seeded demo listings", `${studentDemoProperties.length} listings`, "seed");
  };

  // Helper: get current user's accountStatus
  const currentUserAccountStatus = userSession
    ? (registeredUsers.find(u => u.username === userSession.username)?.accountStatus ?? "approved")
    : "approved";

  const isLandlordApproved = userSession?.role !== "landlord" || currentUserAccountStatus === "approved";
  const isGuest = userSession?.role === "guest";

  // Landlord tool: Clear all listings to start completely fresh
  const handleClearAllListings = () => {
    showNotif({
      type: "error",
      title: "🗑 Clear All Listings?",
      message: "This will permanently delete ALL property listings from the database. This cannot be undone.",
      confirmLabel: "Yes, Clear All",
      cancelLabel: "Cancel",
      onConfirm: () => {
        propertiesList.forEach(p => deleteProperty(p.id).catch(console.error));
        setPropertiesList([]);
        setSelectedProperty(null);
        logActivity("Cleared all listings", "All listings removed", "clear");
      },
    });
  };

  // Handle Login and Signup submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Block login/signup until Supabase users are loaded
    if (!usersLoaded) {
      setLoginError("Loading user data, please wait a moment...");
      return;
    }

    const usernameVal = loginUsername.trim().toLowerCase();
    const contactVal = signupEmail.trim();
    const displayName = usernameVal ? usernameVal.charAt(0).toUpperCase() + usernameVal.slice(1) : "User";

    if (authMode === "signup") {
      if (!usernameVal || !contactVal || !loginPassword.trim()) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Paki-kumpleto ang iyong Email/Mobile Number, Username, at Password!"
            : "Please fill in your Email or Mobile Number, Username, and Password!"
        );
        return;
      }

      // Check if username already exists
      const existingUsername = registeredUsers.find(
        u => u.username.trim().toLowerCase() === usernameVal
      );
      if (existingUsername) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Gamit na ang Username na ito! Paki-pili ng iba."
            : "This username is already taken! Please choose another one."
        );
        return;
      }

      // Check if email or mobile already registered
      const existingContact = registeredUsers.find(u => {
        const uEmail = (u.email || "").trim().toLowerCase();
        const uMobile = (u.mobile || "").trim();
        return (uEmail && uEmail === contactVal.toLowerCase()) || (uMobile && uMobile === contactVal);
      });

      if (existingContact) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Nakarehistro na ang Email o Mobile Number na ito! Paki-log in na lamang."
            : "This Email or Mobile Number is already registered! Please log in instead."
        );
        return;
      }

      const isEmail = contactVal.includes("@");

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      // Validate PH mobile format (09XXXXXXXXX — 11 digits)
      const mobileRegex = /^09\d{9}$/;

      if (isEmail && !emailRegex.test(contactVal)) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Hindi valid ang format ng Email. Halimbawa: juan@gmail.com"
            : "Invalid email format. Example: juan@gmail.com"
        );
        return;
      }

      if (!isEmail && !mobileRegex.test(contactVal)) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Hindi valid ang Mobile Number. Dapat 11 digits at nagsisimula sa 09. Halimbawa: 09171234567"
            : "Invalid mobile number. Must be 11 digits starting with 09. Example: 09171234567"
        );
        return;
      }

      // Create new user object (pending verification)
      const newUser = {
        name: displayName,
        username: usernameVal,
        role: loginRole,
        password: loginPassword,
        email: isEmail ? contactVal.toLowerCase() : "",
        mobile: !isEmail ? contactVal : "",
        school: "",
        bio: "",
        address: "",
        emergencyContact: "",
        avatar: "",
        facebook: "",
        facebookLink: "",
        permitNo: "",
        permitFile: "",
        permitStatus: "",
        age: "",
        gender: "",
        occupation: "",
        prefLocation: "",
        prefType: "",
        budgetMin: "",
        budgetMax: "",
        occupants: "1",
        moveIn: "",
        stayDuration: "",
        pets: "",
        smoking: "",
        businessName: "",
        yearsOperation: "",
        accountStatus: (loginRole === "landlord" ? "pending" : "approved") as "pending" | "approved" | "rejected"
      };

      // If email provided — send OTP verification first
      if (isEmail) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        setSignupOtpCode(otp);
        setSignupPendingUser(newUser);
        setSignupOtpSending(true);
        emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID_2 || import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_SIGNUP_TEMPLATE_ID,
          {
            to_email: contactVal.toLowerCase(),
            to_name: displayName,
            passcode: otp,
          },
          import.meta.env.VITE_EMAILJS_PUBLIC_KEY_2 || import.meta.env.VITE_EMAILJS_PUBLIC_KEY
        ).then(() => {
          setSignupOtpSent(true);
          setSignupOtpSending(false);
          setLoginError("");
        }).catch((err) => {
          console.error("EmailJS signup error:", JSON.stringify(err));
          setSignupOtpSending(false);
          setLoginError(
            `Failed to send verification email: ${err?.text || err?.message || JSON.stringify(err)}`
          );
        });
        return;
      }

      // Mobile signup — no email verification, create directly
      setRegisteredUsers(prev => [...prev, newUser]);
      upsertUser(newUser).catch((err) => {
        console.error("Failed to save user to Supabase:", err);
        showNotif({ type: "error", title: "Sync Error", message: `DB Error: ${err?.message || JSON.stringify(err)}` });
      });

      // Auto login
      setUserSession({
        role: loginRole,
        name: displayName,
        username: usernameVal
      });

      // Show onboarding welcome modal — reset ALL fields first
      setOnboardingSlide(0);
      setOnboardingName(displayName);
      setOnboardingMobile("");
      setOnboardingAddress("");
      setOnboardingEmergencyContact("");
      setOnboardingAvatar("");
      setOnboardingSchool("");
      setOnboardingBio("");
      setOnboardingFacebook("");
      setOnboardingAge("");
      setOnboardingGender("");
      setOnboardingOccupation("");
      setOnboardingPrefLocation("");
      setOnboardingPrefType("");
      setOnboardingBudgetMin("");
      setOnboardingBudgetMax("");
      setOnboardingOccupants("1");
      setOnboardingMoveIn("");
      setOnboardingStayDuration("");
      setOnboardingPets("");
      setOnboardingSmoking("");
      // Reset landlord fields
      setOnboardingBusinessName("");
      setOnboardingYearsOperation("");
      setOnboardingLandlordGender("");
      setOnboardingLandlordFacebook("");
      setOnboardingLandlordBarangay("");
      setOnboardingLandlordPermitNo("");
      setShowOnboardingModal(true);

      // Reset
      setLoginUsername("");
      setLoginPassword("");
      setSignupEmail("");
      setLoginError("");
    } else {
      // Login mode - accept Username OR Email OR Mobile Number
      const input = loginUsername.trim().toLowerCase();
      if (!input || !loginPassword.trim()) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Paki-lagay ang iyong Username/Email at Password!"
            : "Please enter your Username, Email, or Mobile Number, and Password!"
        );
        return;
      }

      // Fix 2: always fetch fresh users from Supabase on login to prevent deleted accounts from logging in
      const freshUsers = await getAllUsers().catch(() => null);
      if (freshUsers) setRegisteredUsers(freshUsers as any);
      const userSource = freshUsers || registeredUsers;

      const user = userSource.find((u: any) => {
        const uName = u.username.trim().toLowerCase();
        const uEmail = (u.email || "").trim().toLowerCase();
        const uMobile = (u.mobile || "").trim().replace(/\s+/g, "");
        const inputLower = input.trim().toLowerCase();
        const inputClean = input.trim().replace(/\s+/g, "");
        return uName === inputLower || (uEmail && uEmail === inputLower) || (uMobile && uMobile === inputClean);
      });

      if (!user) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Wala pang account na nakarehistro sa Username/Email na ito. Paki-Sign Up muna!"
            : "This account is not registered yet. Please Sign Up first!"
        );
        return;
      }

      if (authMode === "adminLogin" || loginRole === "admin") {
        if (user.role !== "admin") {
          setLoginError(
            prefLanguage === "tagalog"
              ? "Ang account na ito ay hindi rehistradong Admin! Paki-gamit ang pampublikong login."
              : "This account is not a registered System Admin! Please use public login."
          );
          return;
        }
        // Bug 5 fix: check accountStatus for admin accounts
        if (user.accountStatus && user.accountStatus !== "approved") {
          setLoginError(
            prefLanguage === "tagalog"
              ? "Ang account na ito ay hindi aktibo."
              : "This admin account is not currently active."
          );
          return;
        }
      }

      if (user.password && user.password !== loginPassword) {
        setLoginError(
          prefLanguage === "tagalog"
            ? "Maling password! Paki-subukan muli."
            : "Incorrect password! Please try again."
        );
        return;
      }

      // Role mismatch check — only for student/landlord (not admin)
      if (authMode !== "adminLogin" && loginRole !== "admin" && user.role !== loginRole) {
        setLoginError(
          prefLanguage === "tagalog"
            ? `Ang account na ito ay nakarehistro bilang ${user.role === "student" ? "Tenant 🎓" : "Landlord 🏠"}. Paki-piliin ang tamang account type.`
            : `This account is registered as a ${user.role === "student" ? "Tenant 🎓" : "Landlord 🏠"}. Please select the correct account type.`
        );
        return;
      }

      // Successful login
      const session = {
        role: user.role,
        name: user.name,
        username: user.username,
        avatar: user.avatar
      };
      // Reset profile modal state before switching user
      setShowProfileModal(false);
      setProfileTab("menu");
      setProfileEditName("");
      setProfileEditEmail("");
      setProfileEditMobile("");
      setProfileEditAvatar("");
      setSecurityMsg("");
      setSecurityErrorMsg("");
      setProfileEditPassword("");
      setProfileCurrentPassword("");
      setProfileConfirmPassword("");
      setUserSession(session);
      localStorage.setItem("casafinder_user_session", JSON.stringify(session));

      const isDemo = ["juan.student", "nena.landlord", "gumaca.admin", "campus.admin"].includes(user.username);

      if (!isDemo) {
        // Mark as onboarded so onboarding never shows again on login
        localStorage.setItem(`casafinder_onboarded_${user.username}`, "true");
      }
      setShowOnboardingModal(false);

      // Reset
      setLoginUsername("");
      setLoginPassword("");
      setSignupEmail("");
      setLoginError("");
    }
  };

  // Signup OTP Verification Handler
  const [resendCooldown, setResendCooldown] = useState(0);
  const [forgotResendCooldown, setForgotResendCooldown] = useState(0);

  const handleResendSignupOtp = () => {
    if (!signupPendingUser || resendCooldown > 0) return;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setSignupOtpCode(otp);
    setSignupOtpEntered("");
    setLoginError("");
    emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID_2 || import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_SIGNUP_TEMPLATE_ID,
      {
        to_email: signupPendingUser.email,
        to_name: signupPendingUser.name,
        passcode: otp,
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY_2 || import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    ).then(() => {
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown(prev => {
          if (prev <= 1) { clearInterval(interval); return 0; }
          return prev - 1;
        });
      }, 1000);
    }).catch(() => {
      setLoginError("Failed to resend code. Please try again.");
    });
  };
  const handleVerifySignupOtp = () => {
    if (!signupPendingUser) return;
    if (signupOtpEntered.trim() !== signupOtpCode) {
      setLoginError(
        prefLanguage === "tagalog"
          ? "Mali ang verification code. Subukan ulit."
          : "Incorrect verification code. Please try again."
      );
      return;
    }
    // OTP correct — create the account
    setRegisteredUsers(prev => [...prev, signupPendingUser]);
    upsertUser(signupPendingUser).catch((err) => {
      console.error("Failed to save user to Supabase:", err);
    });
    // Auto login
    setUserSession({
      role: signupPendingUser.role,
      name: signupPendingUser.name,
      username: signupPendingUser.username
    });
    // Reset all signup states
    setSignupOtpSent(false);
    setSignupOtpCode("");
    setSignupOtpEntered("");
    setSignupPendingUser(null);
    setLoginUsername("");
    setLoginPassword("");
    setSignupEmail("");
    setLoginError("");
    setShowOnboardingModal(true);
  };

  // Onboarding Save Handler
  const handleSaveOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSession) return;

    const newName = onboardingName.trim() || userSession.name;

    const updatedUsers = registeredUsers.map(u => {
      if (u.username === userSession.username) {
        const base = {
          ...u,
          name: newName,
          mobile: onboardingMobile.trim() || u.mobile,
          address: onboardingAddress.trim() || u.address,
          emergencyContact: onboardingEmergencyContact.trim() || u.emergencyContact,
          avatar: onboardingAvatar.trim() || u.avatar,
          school: onboardingSchool.trim() || u.school,
          bio: onboardingBio.trim() || u.bio,
          facebook: onboardingFacebook.trim() || (u as any).facebook || "",
        };
        if (u.role === "student") {
          return {
            ...base,
            age: onboardingAge.trim() || u.age,
            gender: onboardingGender || u.gender,
            occupation: onboardingOccupation.trim() || u.occupation,
            prefLocation: onboardingPrefLocation.trim() || u.prefLocation,
            prefType: onboardingPrefType || u.prefType,
            budgetMin: onboardingBudgetMin.trim() || u.budgetMin,
            budgetMax: onboardingBudgetMax.trim() || u.budgetMax,
            occupants: onboardingOccupants || u.occupants,
            moveIn: onboardingMoveIn.trim() || u.moveIn,
            stayDuration: onboardingStayDuration || u.stayDuration,
            pets: onboardingPets || u.pets,
            smoking: onboardingSmoking || u.smoking,
          };
        }
        if (u.role === "landlord") {
          return {
            ...base,
            gender: onboardingLandlordGender || u.gender,
            facebook: onboardingLandlordFacebook.trim() || (u as any).facebook || "",
            facebookLink: onboardingLandlordFacebookLink.trim() || (u as any).facebookLink || "",
            address: onboardingLandlordBarangay.trim() || u.address,
            school: onboardingBusinessName.trim() || u.school,
            permitNo: onboardingLandlordPermitNo.trim() || u.permitNo,
            businessName: onboardingBusinessName.trim() || u.businessName,
            yearsOperation: onboardingYearsOperation.trim() || u.yearsOperation,
          };
        }
        return base;
      }
      return u;
    });

    setRegisteredUsers(updatedUsers);
    // Sync to Supabase
    const updatedUser = updatedUsers.find((u: any) => u.username === userSession.username);
    if (updatedUser) upsertUser(updatedUser).catch(console.error);
    const newAvatar = onboardingAvatar.trim() || userSession.avatar;
    if (newAvatar && userSession.username) {
      localStorage.setItem(`casafinder_avatar_${userSession.username}`, newAvatar);
    }
    const onboardingSession = { ...userSession, name: newName, avatar: newAvatar };
    setUserSession(onboardingSession);
    localStorage.setItem("casafinder_user_session", JSON.stringify(onboardingSession));
    setShowOnboardingModal(false);
  };

  // Forgot Password: Search Account handler
  const handleSearchForgotAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const query = forgotQuery.trim().toLowerCase();
    if (!query) {
      setLoginError("Please enter your Username, Email, or Mobile Number.");
      return;
    }

    const found = registeredUsers.find(
      u => u.username.toLowerCase() === query ||
        (u.email && u.email.toLowerCase() === query) ||
        (u.mobile && u.mobile.trim() === query)
    );

    if (!found) {
      setLoginError("No account found for these details. Please check spelling or Sign Up.");
      setForgotFoundUser(null);
    } else {
      setLoginError("");
      setForgotFoundUser(found);
      // Auto-send OTP after finding account
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      setForgotOtpCode(otp);
      setForgotOtpSent(false);
      setForgotOtpVerified(false);
      setForgotOtpEntered("");
      if (found.email) {
        setForgotOtpSending(true);
        const expiry = new Date(Date.now() + 10 * 60000);
        emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
          {
            to_email: found.email,
            to_name: found.name,
            passcode: otp,
            time: expiry.toLocaleTimeString(),
          },
          import.meta.env.VITE_EMAILJS_PUBLIC_KEY
        ).then(() => {
          setForgotOtpSent(true);
          setForgotOtpSending(false);
          setLoginError("");
        }).catch(() => {
          setForgotOtpSending(false);
          setLoginError("Failed to send OTP email. Please try again.");
          setForgotFoundUser(null);
        });
      } else {
        // No email — demo OTP shown on screen
        setForgotOtpSent(true);
      }
    }
  };

  // Forgot Password: Reset Password handler
  const handleResetForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotFoundUser) return;
    // Bug 2 fix: require OTP to be verified before allowing password reset
    if (!forgotOtpVerified) {
      setLoginError("Please verify your OTP first.");
      return;
    }

    if (!forgotNewPassword.trim()) {
      setLoginError("Please enter your new password.");
      return;
    }

    if (forgotNewPassword.trim().length < 3) {
      setLoginError("Password must be at least 3 characters long.");
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setLoginError("Passwords do not match. Please try again.");
      return;
    }

    const updatedUsers = registeredUsers.map(u => {
      if (u.username === forgotFoundUser.username) {
        return { ...u, password: forgotNewPassword.trim() };
      }
      return u;
    });

    setRegisteredUsers(updatedUsers);
    // Sync password reset to Supabase
    const resetUser = updatedUsers.find((u: any) => u.username === forgotFoundUser?.username);
    if (resetUser) upsertUser(resetUser).catch(console.error);
    setForgotSuccessMsg("Successfully reset your password! You can now log in with your new password.");
    setLoginError("");
    setForgotOtpSent(false);
    setForgotOtpVerified(false);
    setForgotOtpCode("");
    setForgotOtpEntered("");
  };

  // Handle direct Quick Demo logins
  const handleQuickLogin = (role: "student" | "landlord" | "admin") => {
    const demoUser = registeredUsers.find(u => u.role === role) || (
      role === "student" ? DEFAULT_DEMO_USERS[0] : role === "landlord" ? DEFAULT_DEMO_USERS[1] : DEFAULT_DEMO_USERS[2]
    );
    // Restore dedicated avatar if available
    const dedicatedAvatar = localStorage.getItem(`casafinder_avatar_${demoUser.username}`) || demoUser.avatar;
    const session = {
      role: role,
      name: demoUser.name,
      username: demoUser.username,
      avatar: dedicatedAvatar
    };
    setUserSession(session);
    localStorage.setItem("casafinder_user_session", JSON.stringify(session));
    localStorage.setItem(`casafinder_onboarded_${demoUser.username}`, "true");

    // Close welcome onboarding wizard for quick demo logins
    setShowOnboardingModal(false);
    setOnboardingSlide(0);
  };

  // Preview onboarding for demo accounts (clears onboarded flag and opens modal)
  const handlePreviewOnboarding = (role: "student" | "landlord") => {
    const demoUser = registeredUsers.find(u => u.role === role) || (
      role === "student" ? DEFAULT_DEMO_USERS[0] : DEFAULT_DEMO_USERS[1]
    );
    const dedicatedAvatar = localStorage.getItem(`casafinder_avatar_${demoUser.username}`) || demoUser.avatar;
    const session = { role, name: demoUser.name, username: demoUser.username, avatar: dedicatedAvatar };
    setUserSession(session);
    localStorage.setItem("casafinder_user_session", JSON.stringify(session));
    localStorage.removeItem(`casafinder_onboarded_${demoUser.username}`);
    // Reset all onboarding fields
    setOnboardingSlide(0);
    setOnboardingName(demoUser.name || "");
    setOnboardingMobile(demoUser.mobile || "");
    setOnboardingAddress(demoUser.address || "");
    setOnboardingEmergencyContact(demoUser.emergencyContact || "");
    setOnboardingAvatar(demoUser.avatar || "");
    setOnboardingSchool(demoUser.school || "");
    setOnboardingBio(demoUser.bio || "");
    setOnboardingFacebook((demoUser as any).facebook || "");
    setOnboardingAge(""); setOnboardingGender(""); setOnboardingOccupation("");
    setOnboardingPrefLocation(""); setOnboardingPrefType("");
    setOnboardingBudgetMin(""); setOnboardingBudgetMax("");
    setOnboardingOccupants("1"); setOnboardingMoveIn(""); setOnboardingStayDuration("");
    setOnboardingPets(""); setOnboardingSmoking("");
    setOnboardingBusinessName(""); setOnboardingYearsOperation("");
    setOnboardingLandlordGender(""); setOnboardingLandlordFacebook(""); setOnboardingLandlordFacebookLink("");
    setOnboardingLandlordBarangay(""); setOnboardingLandlordPermitNo("");
    setShowOnboardingModal(true);
  };

  // Handle Sign Out
  const handleSignOut = () => {
    setUserSession(null);
    setSelectedProperty(null);
    setShowProfileModal(false);
    setProfileTab("menu");
    setProfileEditName("");
    setProfileEditEmail("");
    setProfileEditMobile("");
    setProfileEditAvatar("");
    setSecurityMsg("");
    setSecurityErrorMsg("");
    setProfileEditPassword("");
    setProfileCurrentPassword("");
    setProfileConfirmPassword("");
  };

  // Handle Profile Modal open and populate user info
  const handleOpenProfile = () => {
    if (!userSession) return;
    const current = registeredUsers.find(u => u.username === userSession.username) || {
      name: userSession.name,
      username: userSession.username,
      role: userSession.role,
      email: "",
      mobile: "",
      address: "",
      emergencyContact: "",
      avatar: "",
      password: "",
      school: "",
      bio: ""
    };
    setProfileEditName(current.name || userSession.name);
    setProfileEditEmail(current.email || "");
    setProfileEditMobile(current.mobile || "");
    setProfileEditAddress(current.address || "");
    setProfileEditEmergencyContact(current.emergencyContact || "");
    setProfileEditAvatar(current.avatar || (current.role === "student" ? "🎓" : "🏠"));
    const c = current as any;
    setProfileEditFacebook(c.facebook || "");
    setProfileEditFacebookLink(c.facebookLink || "");
    setProfileEditSchool(c.school || "");
    setProfileEditBio(c.bio || "");
    setProfileEditPermitNo(c.permitNo || "");
    setProfileEditPermitFile(c.permitFile || "");
    // Tenant rental preferences
    if (current.role === "student") {
      setProfileEditAge(c.age || "");
      setProfileEditGender(c.gender || "");
      setProfileEditOccupation(c.occupation || "");
      setProfileEditPrefLocation(c.prefLocation || "");
      setProfileEditPrefType(c.prefType || "");
      setProfileEditBudgetMin(c.budgetMin || "");
      setProfileEditBudgetMax(c.budgetMax || "");
      setProfileEditOccupants(c.occupants || "1");
      setProfileEditMoveIn(c.moveIn || "");
      setProfileEditStayDuration(c.stayDuration || "");
      setProfileEditPets(c.pets || "");
      setProfileEditSmoking(c.smoking || "");
    }
    setProfileEditPermitStatus(c.permitStatus || "");
    setProfileEditPassword("");
    setProfileCurrentPassword("");
    setProfileConfirmPassword("");
    setSecurityMsg("");
    setSecurityErrorMsg("");
    setProfileSuccessMsg("");
    setProfileTab("profile");
    setShowProfileMoreMenu(false);
    setShowProfileModal(true);
  };

  const handleOpenProfileTab = (tab: "profile" | "settings" | "notifications" | "menu" = "profile") => {
    handleOpenProfile();
    setProfileTab(tab);
    setShowProfileMoreMenu(false);
  };

  // Handle Profile update save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSession) return;

    setIsSavingProfile(true);
    setSecurityErrorMsg("");
    setSecurityMsg("");

    // Validation for Security & Password tab
    if (profileTab === "settings" && profileEditPassword.trim()) {
      // Bug 1 fix: verify current password before allowing change
      const currentUser = registeredUsers.find(u => u.username === userSession.username);
      if (profileCurrentPassword.trim() && profileCurrentPassword !== currentUser?.password) {
        setSecurityErrorMsg(
          prefLanguage === "tagalog"
            ? "Mali ang iyong kasalukuyang password!"
            : "Current password is incorrect!"
        );
        setIsSavingProfile(false);
        return;
      }
      if (profileConfirmPassword && profileEditPassword !== profileConfirmPassword) {
        setSecurityErrorMsg(
          prefLanguage === "tagalog"
            ? "Hindi nagmamatch ang Bagong Password at Confirm Password!"
            : "New Password and Confirm Password do not match!"
        );
        setIsSavingProfile(false);
        return;
      }
    }

    // Simulate save delay
    setTimeout(() => {

      // Save Security Preferences
      localStorage.setItem("casafinder_2fa", JSON.stringify(is2FAEnabled));
      localStorage.setItem("casafinder_pin", securityPin);

      const updatedUsers = registeredUsers.map(u => {
        if (u.username === userSession.username) {
          const base = {
            ...u,
            name: profileEditName.trim() || u.name,
            email: profileEditEmail.trim(),
            mobile: profileEditMobile.trim(),
            address: profileEditAddress.trim(),
            emergencyContact: profileEditEmergencyContact.trim(),
            avatar: profileEditAvatar.trim(),
            facebook: profileEditFacebook.trim(),
            facebookLink: profileEditFacebookLink.trim(),
            school: profileEditSchool.trim(),
            bio: profileEditBio.trim(),
            permitNo: profileEditPermitNo.trim(),
            permitFile: profileEditPermitFile.trim(),
            permitStatus: profileEditPermitStatus,
            password: profileEditPassword.trim() || u.password,
          };
          if (u.role === "student") {
            return {
              ...base,
              age: profileEditAge.trim(),
              gender: profileEditGender,
              occupation: profileEditOccupation,
              prefLocation: profileEditPrefLocation,
              prefType: profileEditPrefType,
              budgetMin: profileEditBudgetMin.trim(),
              budgetMax: profileEditBudgetMax.trim(),
              occupants: profileEditOccupants,
              moveIn: profileEditMoveIn,
              stayDuration: profileEditStayDuration,
              pets: profileEditPets,
              smoking: profileEditSmoking,
            };
          }
          return base;
        }
        return u;
      });

      // ERROR HANDLING: Validate that user was found and updated
      const userFound = updatedUsers.some(u => u.username === userSession.username);
      if (!userFound) {
        setSecurityErrorMsg(
          prefLanguage === "tagalog"
            ? "Error: Hindi mahanap ang user account!"
            : "Error: User account not found!"
        );
        console.error("[ProfileUpdate Error] User not found in registered users:", userSession.username);
        setIsSavingProfile(false);
        return;
      }

      setRegisteredUsers(updatedUsers);
      // Sync profile update to Supabase
      const savedUser = updatedUsers.find((u: any) => u.username === userSession.username);
      if (savedUser) upsertUser(savedUser).catch(console.error);

      const newAvatar = profileEditAvatar.trim() || userSession.avatar;
      const updatedSession = {
        ...userSession,
        name: profileEditName.trim() || userSession.name,
        avatar: newAvatar
      };
      setUserSession(updatedSession);
      localStorage.setItem("casafinder_user_session", JSON.stringify(updatedSession));
      // Also persist avatar to a dedicated key so it survives any session reload
      if (newAvatar) {
        localStorage.setItem(`casafinder_avatar_${userSession.username}`, newAvatar);
      }

      if (profileTab === "settings") {
        setSecurityMsg(
          prefLanguage === "tagalog"
            ? "Matagumpay na na-update ang iyong Security, Password, at PIN!"
            : "Your Security, Password, and PIN settings have been saved successfully!"
        );
      }

      // Bug 3 fix: Sync landlord properties with new profile details AND save to Supabase
      if (userSession.role === "landlord") {
        setPropertiesList((prev) => {
          const updated = prev.map((p) => {
            if (
              (p.landlordUsername && p.landlordUsername.toLowerCase() === userSession.username.toLowerCase()) ||
              (p.landlordName && p.landlordName.toLowerCase() === userSession.name.toLowerCase())
            ) {
              return {
                ...p,
                landlordName: profileEditName.trim() || p.landlordName,
                landlordMobile: profileEditMobile.trim() || p.landlordMobile,
                landlordEmail: profileEditEmail.trim() || p.landlordEmail,
                landlordBio: profileEditBio.trim() || p.landlordBio,
                landlordAvatar: profileEditAvatar.trim() || p.landlordAvatar,
                landlordFacebook: profileEditFacebookLink.trim() || profileEditFacebook.trim() || p.landlordFacebook,
                landlordPermits: {
                  ...p.landlordPermits,
                  businessPermit: profileEditPermitNo.trim() ? `BP-GMC-${profileEditPermitNo.trim()}` : p.landlordPermits?.businessPermit
                }
              };
            }
            return p;
          });
          // Sync updated landlord properties to Supabase
          updated
            .filter(p => p.landlordUsername?.toLowerCase() === userSession.username.toLowerCase())
            .forEach(p => upsertProperty(p).catch(console.error));
          return updated;
        });
      }

      setProfileSuccessMsg(
        prefLanguage === "tagalog"
          ? "Na-save nang matagumpay ang iyong Profile at Settings! ✨"
          : "Successfully saved your Profile and Settings! ✨"
      );
      setTimeout(() => {
        setProfileSuccessMsg("");
      }, 4000);

      setIsSavingProfile(false);
    }, 600); // Simulate save processing time
  };

  // Trigger filters on Search Button click
  const handleSearch = () => {
    setIsSearchLoading(true);

    // Simulate search delay for better UX
    setTimeout(() => {
      if (barangaySearchQuery) {
        setActiveBarangay(barangaySearchQuery);
      } else {
        setActiveBarangay(barangayInput);
      }
      setActiveType(typeInput);
      setActivePriceRange(priceInput);
      setActiveAmenityGender(amenityGenderInput);
      setIsSearchLoading(false);
    }, 400);
  };

  // Reset all search and filter options
  const handleResetFilters = () => {
    setBoardingHouseSearchQuery("");
    setBarangaySearchQuery("");
    setBarangayInput("All");
    setTypeInput("All");
    setPriceInput("All");
    setAmenityGenderInput("All");
    setActiveBarangay("All");
    setActiveType("All");
    setActivePriceRange("All");
    setActiveAmenityGender("All");
  };

  // Handle toggle of amenities in creation form
  const toggleAmenity = (amenity: string) => {
    setNewSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  // Handle image file upload (Landlord uploads real photos from device gallery/camera)
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 12 * 1024 * 1024) {
        showNotif({ type: "error", title: "Image Too Large", message: "Image size exceeds 12MB. Please choose a smaller file." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setNewImageUrl(reader.result);
          setUploadedFileName(file.name);
          setIsCustomUpload(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Open landlord listing modal initialized with default Gumaca location
  const handleOpenAddModal = () => {
    if (!isLandlordApproved) return; // Block unapproved landlords
    setNewTitle("");
    setNewPrice("");
    setNewAddress("");
    setNewNeighborhood("Barangay Tabing Dagat");
    setNewDescription("");
    setNewImageUrl("");
    setUploadedFileName("");
    setIsCustomUpload(false);
    setNewSelectedAmenities([]);
    setIsPinCustomized(false);
    setNewCustomLat(null);
    setNewCustomLng(null);
    setShowAddModal(true);
  };

  // Submitting a new or edited landlord property listing
  const handleAddPropertySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // SECURITY: Only approved landlords can post
    if (userSession?.role !== "landlord") {
      showNotif({ 
        type: "error", 
        title: prefLanguage === "tagalog" ? "❌ Access Denied" : "❌ Access Denied", 
        message: prefLanguage === "tagalog" 
          ? "Landlord accounts lang ang pwedeng mag-post ng listings." 
            : "Only landlord accounts can post listings." 
      });
      setShowAddModal(false);
      return;
    }

    const currentUser = registeredUsers.find(u => u.username === userSession.username);
    if (currentUser?.accountStatus !== "approved") {
      showNotif({ 
        type: "error", 
        title: prefLanguage === "tagalog" ? "❌ Hindi Ka Pa Naaprubahan" : "❌ Account Not Approved", 
        message: prefLanguage === "tagalog" 
          ? "Ang iyong landlord account ay kailangang aprubahan muna ng Admin bago ka makapag-post ng listing." 
          : "Your landlord account must be approved by an Admin before you can post listings." 
      });
      setShowAddModal(false);
      return;
    }

    if (!newTitle.trim() || !newPrice || !newAddress.trim()) {
      showNotif({ type: "warning", title: "Incomplete Details", message: "Please fill in the Title, Price, and Address for your Boarding House or Apartment!" });
      return;
    }

    if (!newImageUrls || newImageUrls.length === 0) {
      showNotif({ type: "warning", title: "Photo Required 📸", message: "Please add at least one photo of your property before posting!\n\nPhotos help attract more student tenants." });
      return;
    }

    const finalImages = newImageUrls; // Array of images
    const finalImage = newImageUrls[0]; // Main image (first one)

    // Parse coordinates if landlord selected pin or used GPS on Map
    let finalLat = 13.9232;
    let finalLng = 122.1014;
    let locationPinned = false;

    if (newCustomLat !== null && newCustomLng !== null) {
      // Landlord set an exact pin
      finalLat = newCustomLat;
      finalLng = newCustomLng;
      locationPinned = true;
    } else {
      // No pin set — try to use boundary centroid of selected barangay
      const barangayId = normalizeBarangayId(newNeighborhood);
      const polygons = loadBarangayPolygons();
      const polygon = polygons[barangayId];
      if (polygon && polygon.vertices.length >= 3) {
        // Compute centroid of boundary polygon
        const sumLat = polygon.vertices.reduce((s, v) => s + v[0], 0);
        const sumLng = polygon.vertices.reduce((s, v) => s + v[1], 0);
        finalLat = sumLat / polygon.vertices.length;
        finalLng = sumLng / polygon.vertices.length;
        locationPinned = false; // centroid — not an exact pin
      } else {
        // No boundary available — use neighborhood default
        const defaultCoords = getNeighborhoodDefaultLatLng(newNeighborhood);
        finalLat = defaultCoords[0];
        finalLng = defaultCoords[1];
        locationPinned = false;
      }
    }

    const currentLandlordObj = registeredUsers.find((u) => u.username === userSession?.username);
    const landlordName = userSession?.name || "";
    const landlordUsername = userSession?.username || "";
    const landlordMobile = currentLandlordObj?.mobile || "";
    const landlordEmail = currentLandlordObj?.email || "";
    const landlordBio = currentLandlordObj?.bio || "";
    const landlordPermitNo = currentLandlordObj?.permitNo;

    // Check if editing existing property
    if (editingProperty) {
      const updatedProperty: Property = {
        ...editingProperty,
        title: newTitle,
        price: Number(newPrice),
        type: newType,
        beds: Number(newBeds),
        baths: Number(newBaths),
        sqft: Number(newSqft),
        address: newAddress,
        neighborhood: newNeighborhood,
        description: newDescription || `${newType} in ${newNeighborhood} near student facilities.`,
        image: finalImage, // Main image (first)
        images: finalImages, // All images array
        features: newSelectedAmenities.length > 0 ? newSelectedAmenities : ["Bedspace Provided"],
        tags: newSelectedAmenities.slice(0, 3).length > 0 ? newSelectedAmenities.slice(0, 3) : [newType, "Student-friendly"],
        parking: newParking,
        heating: newCooling,
        coordinates: {
          x: Number(finalLat.toFixed(5)),
          y: Number(finalLng.toFixed(5))
        },
        genderPolicy: newGenderPolicy,
        locationPinned,
      };

      setPropertiesList(prev => prev.map(p => p.id === editingProperty.id ? updatedProperty : p));
      // Update in Supabase
      upsertProperty(updatedProperty).catch(console.error);

      showNotif({
        type: "success",
        title: prefLanguage === "tagalog" ? "✅ Na-update ang Listing!" : "✅ Listing Updated!",
        message: prefLanguage === "tagalog" ? "Na-save na ang mga pagbabago." : "Your changes have been saved.",
      });

      // Reset
      setEditingProperty(null);
    } else {
      // Creating new property
      const newProperty: Property = {
        id: "prop-" + Date.now(),
        title: newTitle,
        price: Number(newPrice),
        type: newType,
        beds: Number(newBeds),
        baths: Number(newBaths),
        sqft: Number(newSqft),
        address: newAddress,
        city: "Gumaca",
        neighborhood: newNeighborhood,
        description: newDescription || `${newType} in ${newNeighborhood} near student facilities.`,
        image: finalImage, // Main image (first)
        images: finalImages, // All images array
        features: newSelectedAmenities.length > 0 ? newSelectedAmenities : ["Bedspace Provided"],
        tags: newSelectedAmenities.slice(0, 3).length > 0 ? newSelectedAmenities.slice(0, 3) : [newType, "Student-friendly"],
        yearBuilt: new Date().getFullYear(),
        parking: newParking,
        heating: newCooling,
        coordinates: {
          x: Number(finalLat.toFixed(5)),
          y: Number(finalLng.toFixed(5))
        },
        genderPolicy: newGenderPolicy,
        landlordUsername: landlordUsername,
        landlordName: landlordName,
        landlordMobile: landlordMobile,
        landlordEmail: landlordEmail,
        landlordAvatar: currentLandlordObj?.avatar || "",
        landlordBio: landlordBio,
        landlordFacebook: (currentLandlordObj as any)?.facebook || "",
        approvalStatus: userSession?.role === "admin" ? "approved" : "pending",
        availableSlots: newBeds,
        locationPinned,
        landlordPermits: landlordPermitNo ? {
          businessPermit: landlordPermitNo.startsWith("BP-") ? landlordPermitNo : `BP-GMC-${landlordPermitNo}`
        } : undefined
      };

      setPropertiesList(prev => [newProperty, ...prev]);
      // Save to Supabase
      upsertProperty(newProperty).catch(console.error);

      if (userSession?.role !== "admin") {
        showNotif({
          type: "info",
          title: prefLanguage === "tagalog" ? "⏳ Naipasa na ang iyong Post!" : "⏳ Listing Submitted!",
          message: prefLanguage === "tagalog"
            ? "Nakatambay ito sa ADMIN APPROVAL at HINDI MUNA LALABAS SA WEBSITE hangga't hindi ito inaaprubahan ng Admin."
            : "Your listing is pending ADMIN APPROVAL and will NOT appear on the public website until an Admin approves it.",
        });
      } else {
        showNotif({
          type: "success",
          title: "✅ Listing Posted!",
          message: "Your property is now live on CasaFinder Gumaca."
        });
      }
    }

    // Reset Form Fields
    setNewTitle("");
    setNewPrice("");
    setNewType("Boarding House");
    setNewBeds(1);
    setNewBaths(1);
    setNewSqft(15);
    setNewAddress("");
    setNewNeighborhood("Barangay Tabing Dagat");
    setNewDescription("");
    setNewImageUrl("");
    setNewImageUrls([]); // Clear images array
    setUploadedFileName("");
    setIsCustomUpload(false);
    setNewSelectedAmenities([]);
    setNewParking("No Parking");
    setNewCooling("Electric Fan");
    setNewGenderPolicy("Both");
    setNewCustomLat(null);
    setNewCustomLng(null);
    setIsPinCustomized(false);

    setShowAddModal(false);

    if (userSession?.role !== "admin") {
      showNotif({
        type: "info",
        title: prefLanguage === "tagalog" ? "⏳ Naipasa na ang iyong Post!" : "⏳ Listing Submitted!",
        message: prefLanguage === "tagalog"
          ? "Nakatambay ito sa ADMIN APPROVAL at HINDI MUNA LALABAS SA WEBSITE hangga't hindi ito inaaprubahan ng Admin."
          : "Your listing is pending ADMIN APPROVAL and will NOT appear on the public website until an Admin approves it.",
      });
    }
  };

  const handleDeleteProperty = (id: string) => {
    setPropertiesList(prev => prev.filter(p => p.id !== id));
    // Delete from Supabase
    deleteProperty(id).catch(console.error);
    if (selectedProperty?.id === id) setSelectedProperty(null);
    if (detailModalProperty?.id === id) setDetailModalProperty(null);
    if (landlordProfileProperty?.id === id) setLandlordProfileProperty(null);
  };

  const handleEditProperty = (property: Property) => {
    // SECURITY: Only approved landlords can edit
    if (userSession?.role !== "landlord") {
      showNotif({ 
        type: "error", 
        title: "❌ Access Denied", 
        message: "Only landlord accounts can edit listings." 
      });
      return;
    }

    const currentUser = registeredUsers.find(u => u.username === userSession.username);
    if (currentUser?.accountStatus !== "approved") {
      showNotif({ 
        type: "error", 
        title: prefLanguage === "tagalog" ? "❌ Hindi Ka Pa Naaprubahan" : "❌ Account Not Approved", 
        message: prefLanguage === "tagalog" 
          ? "Kailangan mong maging approved landlord para mag-edit ng listings." 
          : "You must be an approved landlord to edit listings." 
      });
      return;
    }

    setEditingProperty(property);
    // Pre-fill form with property data
    setNewTitle(property.title);
    setNewPrice(property.price);
    setNewType(property.type);
    setNewBeds(property.beds);
    setNewBaths(property.baths);
    setNewSqft(property.sqft || 15);
    setNewAddress(property.address);
    setNewNeighborhood(property.neighborhood);
    setNewDescription(property.description || "");
    setNewImageUrl(property.image);
    setNewImageUrls(property.images || [property.image]); // Load existing images or fallback to main image
    setNewSelectedAmenities(property.amenities || []);
    setNewParking(property.parking || "No Parking");
    setNewCooling(property.cooling || "Electric Fan");
    setNewGenderPolicy(property.genderPolicy || "Both");
    setNewCustomLat(property.customLat ?? null);
    setNewCustomLng(property.customLng ?? null);
    setShowAddModal(true);
  };

  // Update available slots for a property (landlord only)
  const handleUpdateSlots = (id: string, slots: number | null) => {
    setPropertiesList(prev => prev.map(p => p.id === id ? { ...p, availableSlots: slots } : p));
    updateAvailableSlots(id, slots).catch(console.error);
    // Also update detailModalProperty if open
    if (detailModalProperty?.id === id) {
      setDetailModalProperty(prev => prev ? { ...prev, availableSlots: slots } : prev);
    }
  };

  const handleApproveProperty = (id: string) => {
    const prop = propertiesList.find(p => p.id === id);
    setPropertiesList(prev => prev.map(p => p.id === id ? { ...p, approvalStatus: "approved" as const } : p));
    // Sync to Supabase
    updatePropertyApproval(id, "approved").catch(console.error);
    logActivity("Approved listing", prop?.title || id, "approve");
    showNotif({ type: "success", title: "✅ Listing Approved!", message: prefLanguage === "tagalog" ? "Na-approve na ang listing! Lalabas na ito sa pampublikong website." : "Listing approved! It will now appear on the public website." });
  };

  // Admin action: Reject listing
  const handleRejectProperty = (id: string, reason?: string) => {
    const prop = propertiesList.find(p => p.id === id);
    setPropertiesList(prev => prev.map(p => p.id === id ? { ...p, approvalStatus: "rejected" as const, rejectionReason: reason || "" } : p));
    // Sync to Supabase
    updatePropertyApproval(id, "rejected", reason).catch(console.error);
    logActivity("Rejected listing", prop?.title || id, "reject");
    showNotif({ type: "error", title: "❌ Listing Rejected", message: prefLanguage === "tagalog" ? "Na-reject ang listing." : "The listing has been rejected." });
  };

  // Admin action: Approve landlord account
  const handleApproveLandlordAccount = (username: string) => {
    const user = registeredUsers.find(u => u.username === username);
    setRegisteredUsers(prev => prev.map(u =>
      u.username === username ? { ...u, accountStatus: "approved" as const } : u
    ));
    setPropertiesList(prev => prev.map(p =>
      p.landlordUsername === username ? { ...p, approvalStatus: "approved" as const } : p
    ));
    // Sync to Supabase
    updateUser(username, { accountStatus: "approved" }).catch(console.error);
    propertiesRef.current.filter(p => p.landlordUsername === username).forEach(p =>
      updatePropertyApproval(p.id, "approved").catch(console.error)
    );
    logActivity(`Approved landlord account`, user?.name || username, "approve");
  };

  const handleRejectLandlordAccount = (username: string, reason?: string) => {
    const user = registeredUsers.find(u => u.username === username);
    setRegisteredUsers(prev => prev.map(u =>
      u.username === username ? { ...u, accountStatus: "rejected" as const, rejectionReason: reason || "" } : u
    ));
    setPropertiesList(prev => prev.map(p =>
      p.landlordUsername === username ? { ...p, approvalStatus: "rejected" as const } : p
    ));
    // Sync to Supabase
    updateUser(username, { accountStatus: "rejected", rejectionReason: reason || "" }).catch(console.error);
    propertiesRef.current.filter(p => p.landlordUsername === username).forEach(p =>
      updatePropertyApproval(p.id, "rejected", reason).catch(console.error)
    );
    logActivity(`Rejected landlord account`, user?.name || username, "reject");
  };

  const handleDeleteUser = (username: string) => {
    const user = registeredUsers.find(u => u.username === username);
    if (!user) return;
    if (user.username === userSession?.username) {
      showNotif({ type: "error", title: "Cannot Delete", message: "Hindi mo matatanggal ang sarili mong account." });
      return;
    }
    if (user.role === "admin") {
      showNotif({ type: "error", title: "Cannot Delete Admin", message: "Hindi pwedeng tanggalin ang admin accounts." });
      return;
    }
    showNotif({
      type: "error",
      title: "Delete Account?",
      message: `Permanenteng matatanggal ang account ni ${user.name} (@${user.username}). Hindi ito mababawi.`,
      confirmLabel: "Yes, Delete",
      cancelLabel: "Cancel",
      onConfirm: () => {
        setRegisteredUsers(prev => prev.filter(u => u.username !== username));
        // Delete from Supabase
        deleteUser(username).catch(console.error);
        // Clear their localStorage session if they were logged in
        const savedSession = localStorage.getItem("casafinder_user_session");
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            if (parsed?.username === username) {
              localStorage.removeItem("casafinder_user_session");
            }
          } catch {}
        }
        logActivity(`Deleted user account`, user.name || username, "reject");
        showNotif({ type: "success", title: "Account Deleted", message: `Na-delete na ang account ni ${user.name} (@${user.username}).` });
      },
    });
  };

  // Student rating & review handler
  const handleAddReview = (propertyId: string, rating: number, comment: string) => {
    const newReview = {
      id: "rev-" + Date.now(),
      studentName: userSession?.name || "Student User",
      studentUsername: userSession?.username || "student",
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })
    };

    setPropertiesList(prev => prev.map(p => {
      if (p.id === propertyId) {
        const updatedReviews = [newReview, ...(p.reviews || [])];
        const updatedProp = { ...p, reviews: updatedReviews };
        if (selectedProperty?.id === propertyId) setSelectedProperty(updatedProp);
        if (detailModalProperty?.id === propertyId) setDetailModalProperty(updatedProp);
        // Sync reviews to Supabase
        updatePropertyReviews(propertyId, updatedReviews).catch(console.error);
        return updatedProp;
      }
      return p;
    }));
  };

  // Review reply handler (Landlord or Student reply)
  const handleAddReply = (propertyId: string, reviewId: string, comment: string) => {
    if (!comment.trim()) return;

    const newReply = {
      id: "reply-" + Date.now(),
      authorName: userSession?.name || (userSession?.role === "landlord" ? "Landlord / Owner" : "Student User"),
      authorUsername: userSession?.username || "user",
      authorRole: (userSession?.role || "landlord") as "landlord" | "student",
      comment: comment.trim(),
      date: new Date().toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })
    };

    setPropertiesList(prev => prev.map(p => {
      if (p.id === propertyId) {
        const updatedReviews = (p.reviews || []).map(r => {
          if (r.id === reviewId) {
            return {
              ...r,
              replies: [...(r.replies || []), newReply]
            };
          }
          return r;
        });
        const updatedProp = { ...p, reviews: updatedReviews };
        if (selectedProperty?.id === propertyId) {
          setSelectedProperty(updatedProp);
        }
        return updatedProp;
      }
      return p;
    }));
  };

  // Filter & Sort properties based on search options
  const processedProperties = useMemo(() => {
    let result = [...propertiesList];

    // STRICT ADMIN vs PUBLIC APPROVAL FILTER:
    // If Admin is logged in, filter by adminTabFilter ("pending", "approved", "rejected", "all")
    // If Landlord is on "My Listings" view, show ALL of their own posts (any approval status)
    // For everyone else (Tenants, Guests, & Landlords on Public Feed): ONLY APPROVED POSTS ARE SHOWN!
    if (userSession?.role === "admin") {
      if (adminTabFilter === "pending") {
        result = result.filter(p => p.approvalStatus === "pending");
      } else if (adminTabFilter === "approved") {
        result = result.filter(p => p.approvalStatus === "approved" || !p.approvalStatus);
      } else if (adminTabFilter === "rejected") {
        result = result.filter(p => p.approvalStatus === "rejected");
      }
    } else if (userSession?.role === "landlord" && showLandlordPendingOnly) {
      // My Listings: show ONLY this landlord's own posts (matched by username strictly)
      result = result.filter(p =>
        p.landlordUsername?.toLowerCase() === userSession.username.toLowerCase()
      );
    } else {
      result = result.filter(p => p.approvalStatus === "approved" || !p.approvalStatus);
    }

    // Filter by Boarding House name, title, address, description, or features typing query
    if (boardingHouseSearchQuery.trim()) {
      const q = boardingHouseSearchQuery.toLowerCase().trim();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.neighborhood.toLowerCase().includes(q) ||
        p.features.some(f => f.toLowerCase().includes(q))
      );
    }

    // Filter by Barangay (typed query or selected activeBarangay)
    if (barangaySearchQuery.trim() && barangaySearchQuery.trim().toLowerCase() !== "all") {
      const bq = barangaySearchQuery.toLowerCase().trim();
      result = result.filter((p) =>
        p.neighborhood.toLowerCase().includes(bq)
      );
    } else if (activeBarangay !== "All") {
      result = result.filter((p) => p.neighborhood === activeBarangay);
    }

    // Filter by Property Type
    if (activeType !== "All") {
      result = result.filter((p) => p.type === activeType);
    }

    // Filter by Price Range Brackets (Option C)
    if (activePriceRange === "under1500") {
      result = result.filter((p) => p.price < 1500);
    } else if (activePriceRange === "1500-3000") {
      result = result.filter((p) => p.price >= 1500 && p.price <= 3000);
    } else if (activePriceRange === "3000-5000") {
      result = result.filter((p) => p.price >= 3000 && p.price <= 5000);
    } else if (activePriceRange === "5000-10000") {
      result = result.filter((p) => p.price >= 5000 && p.price <= 10000);
    } else if (activePriceRange === "above10000") {
      result = result.filter((p) => p.price > 10000);
    }

    // Filter by Amenities / Gender Preference (Girls Only, Boys Only, Both)
    if (activeAmenityGender === "Girls Only") {
      result = result.filter((p) => {
        if (p.genderPolicy) {
          return p.genderPolicy === "Girls Only";
        }

        const lowerTitle = p.title.toLowerCase();
        const lowerDesc = p.description.toLowerCase();
        const lowerFeatures = p.features.map(f => f.toLowerCase());
        const lowerTags = p.tags.map(t => t.toLowerCase());

        if (lowerFeatures.some(f => f.includes("male only") || f.includes("boys only") || f.includes("panlalaki"))) return false;
        if (lowerTags.some(t => t.includes("boys only") || t.includes("male only"))) return false;

        return (
          lowerFeatures.some(f => f.includes("female") || f.includes("girl") || f.includes("pambabae")) ||
          lowerTags.some(t => t.includes("female") || t.includes("girl")) ||
          lowerTitle.includes("female") || lowerTitle.includes("girl") ||
          lowerDesc.includes("female") || lowerDesc.includes("girls")
        );
      });
    } else if (activeAmenityGender === "Boys Only") {
      result = result.filter((p) => {
        if (p.genderPolicy) {
          return p.genderPolicy === "Boys Only";
        }

        const lowerTitle = p.title.toLowerCase();
        const lowerDesc = p.description.toLowerCase();
        const lowerFeatures = p.features.map(f => f.toLowerCase());
        const lowerTags = p.tags.map(t => t.toLowerCase());

        if (lowerFeatures.some(f => f.includes("female only") || f.includes("girls only") || f.includes("pambabae"))) return false;
        if (lowerTags.some(t => t.includes("girls only") || t.includes("female only"))) return false;

        return (
          lowerFeatures.some(f => f.includes("male") || f.includes("boy") || f.includes("panlalaki")) ||
          lowerTags.some(t => t.includes("male") || t.includes("boy")) ||
          lowerTitle.includes("male") || lowerTitle.includes("boy") ||
          lowerDesc.includes("male") || lowerDesc.includes("boys")
        );
      });
    } else if (activeAmenityGender === "Both") {
      result = result.filter((p) => {
        if (p.genderPolicy) {
          return p.genderPolicy === "Both";
        }

        const lowerTitle = p.title.toLowerCase();
        const lowerDesc = p.description.toLowerCase();
        const lowerFeatures = p.features.map(f => f.toLowerCase());
        const lowerTags = p.tags.map(t => t.toLowerCase());

        return (
          lowerFeatures.some(f => f.includes("both") || f.includes("co-ed") || f.includes("male & female") || f.includes("pareho")) ||
          lowerTags.some(t => t.includes("both") || t.includes("co-ed")) ||
          lowerTitle.includes("both") || lowerTitle.includes("co-ed") ||
          lowerDesc.includes("both") || lowerDesc.includes("co-ed")
        );
      });
    }

    // Sort based on activeSortBy
    const getAvgRating = (p: typeof result[0]) => {
      const reviews = p.reviews || [];
      if (reviews.length === 0) return 0;
      return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    };

    if (activeSortBy === "top_rated") {
      result.sort((a, b) => getAvgRating(b) - getAvgRating(a));
    } else if (activeSortBy === "most_reviewed") {
      result.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
    } else if (activeSortBy === "price_asc") {
      result.sort((a, b) => a.price - b.price);
    } else {
      // price_desc (default)
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [propertiesList, boardingHouseSearchQuery, barangaySearchQuery, activeBarangay, activeType, activePriceRange, activeAmenityGender, userSession, adminTabFilter, showLandlordPendingOnly, activeSortBy]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#faf9f6] to-indigo-50 dark:from-stone-900 dark:to-stone-800 flex flex-col items-center justify-center p-6 text-stone-900 dark:text-stone-100 antialiased relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/30 via-transparent to-pink-100/30 dark:from-indigo-900/10 dark:via-transparent dark:to-pink-900/10" />
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-md w-full text-center space-y-8 z-10"
        >
          {/* Enhanced logo with loading spinner */}
          <div className="relative flex justify-center">
            <div className="relative h-48 w-48 flex items-center justify-center">
              {/* Outer animated ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-transparent border-t-indigo-400/50 border-r-pink-400/30 border-b-indigo-400/30 border-l-pink-400/50 rounded-full"
              />
              
              {/* Logo container */}
              <div className="relative h-36 w-36 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-200/50 dark:shadow-indigo-900/30 bg-white dark:bg-stone-800 p-2">
                <img 
                  src="/casafinder-logo.png" 
                  alt="CasaFinder" 
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80";
                  }}
                />
              </div>
              
              {/* Loading spinner in corner */}
              <div className="absolute -top-2 -right-2">
                <LoadingSpinner size="lg" variant="primary" />
              </div>
            </div>
          </div>

          {/* Enhanced loading content */}
          <div className="flex flex-col items-center gap-6">
            {/* Title */}
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-display font-bold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
                CasaFinder
              </h1>
              <p className="text-sm font-medium text-stone-600 dark:text-stone-300 uppercase tracking-wider">
                Smart Home-Finding Platform
              </p>
            </div>

            {/* Progress indicator */}
            <div className="w-full max-w-xs space-y-3">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-stone-600 dark:text-stone-300">
                  {loadingProgress < 30 ? "Loading core system..." :
                   loadingProgress < 60 ? "Preparing database..." :
                   loadingProgress < 85 ? "Initializing features..." :
                   "Finalizing setup..."}
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {loadingProgress}%
                </span>
              </div>
              
              {/* Enhanced progress bar */}
              <div className="w-full h-2.5 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-indigo-500 rounded-full relative"
                >
                  {/* Shimmer effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    animate={{ x: ['0%', '100%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </motion.div>
              </div>
            </div>

            {/* Loading status */}
            <div className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-800 rounded-full px-4 py-2">
              <LoadingSpinner size="sm" variant="primary" />
              <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                {loadingProgress < 40 ? "Loading Gumaca property data..." :
                 loadingProgress < 70 ? "Preparing interactive maps..." :
                 loadingProgress < 90 ? "Setting up AI features..." :
                 "Almost ready! 🎉"}
              </p>
            </div>
            
            {/* Version info */}
            <p className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">
              CasaFinder v1.0 • {new Date().getFullYear()}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Show T&C after loading, before sign-in page — only if not already logged in
  if (showTerms && !userSession) {
    return (
      <TermsModal
        isOpen={true}
        onAccept={() => setShowTerms(false)}
        onDecline={() => setShowTerms(false)}
      />
    );
  }

  if (!userSession) {
    return (
      <>
      <div className="w-full min-h-screen bg-slate-50 text-slate-800 font-sans flex antialiased lg:h-screen lg:overflow-hidden">

        {/* LEFT HERO PANEL — desktop only */}
        <div className="hidden lg:flex lg:w-[44%] relative flex-col justify-between p-10 xl:p-14 overflow-hidden shrink-0 h-full">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-pink-50" />
          <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-400/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-400/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none" />

          {/* Top: Brand name only */}
          <div className="relative z-10 flex items-center gap-2">
            <span className="font-bold text-slate-400 text-sm tracking-widest uppercase">CasaFinder</span>
          </div>

          {/* Center: Main Hero Content */}
          <div className="relative z-10 space-y-8">
            {/* Big circular logo centered */}
            <div className="flex flex-col items-start gap-5">
              <div className="h-36 w-36 rounded-full overflow-hidden ring-4 ring-white shadow-2xl shadow-indigo-200/60 shrink-0">
                <img src="/casafinder-logo.png" alt="CasaFinder" className="w-full h-full object-contain bg-white p-1" />
              </div>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/80 backdrop-blur-sm border border-emerald-200 rounded-full text-xs font-semibold text-emerald-700 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live · Gumaca, Quezon
                </div>
                <h1 className="text-3xl xl:text-4xl font-black leading-[1.15] tracking-tight text-slate-800">
                  Your Partner in<br />
                  <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">Finding Your Home</span>
                </h1>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                  Discover verified boarding houses and apartments near SLSU, EQC, PIAT, GNHS, and Holy Child College in Gumaca, Quezon.
                </p>
              </div>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { label: "AI Matching", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
                { label: "Verified Listings", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                { label: "Interactive Map", color: "bg-blue-50 text-blue-700 border-blue-200" },
                { label: "Student-Friendly", color: "bg-pink-50 text-pink-700 border-pink-200" },
              ].map(f => (
                <span key={f.label} className={`px-3 py-1.5 border rounded-full text-xs font-semibold shadow-xs ${f.color}`}>{f.label}</span>
              ))}
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-8 pt-2 border-t border-slate-100">
              {[
                { value: "5+", label: "Schools Nearby" },
                { value: "12", label: "Barangays" },
                { value: "Free", label: "To Use" },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-2xl font-black text-slate-800">{s.value}</p>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: Footer */}
          <p className="relative z-10 text-[11px] text-slate-400">© 2026 CasaFinder · Gumaca, Quezon, Philippines</p>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="flex-1 flex justify-center p-4 sm:p-8 py-6 sm:py-8 bg-[#ffffff] border-l border-slate-100 overflow-y-auto lg:h-full min-h-screen">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-sm sm:max-w-md pb-6"
          >
            {/* Mobile logo */}
            <div className="flex lg:hidden flex-col items-center justify-center gap-1.5 mb-3">
              <div className="h-12 w-12 rounded-full overflow-hidden ring-2 ring-pink-500/10 shadow-md">
                <img src="/casafinder-logo.png" alt="CasaFinder" className="w-full h-full object-contain bg-[#ffffff] p-1" />
              </div>
              <span className="font-black text-slate-800 text-lg tracking-tight">CasaFinder</span>
            </div>

            {/* ADMIN LOGIN */}
            {authMode === "adminLogin" ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-stone-800">Admin Portal</h2>
                  <p className="text-stone-500 text-sm mt-1">Restricted — authorized officers only.</p>
                </div>
                <div className="p-3.5 bg-amber-500/5 border border-amber-500/20 rounded-2xl text-xs text-amber-800 leading-relaxed">
                  🔒 Restricted access — authorized officers only.
                </div>
                {loginError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">⚠️ {loginError}</div>}
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Admin Username</label>
                    <input type="text" required placeholder="Enter admin username" value={loginUsername} onChange={e => setLoginUsername(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white rounded-xl px-4 py-3 text-sm text-stone-800 font-mono placeholder-stone-400 focus:outline-none transition-all" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Password</label>
                    <div className="relative">
                      <input type={showPassword ? "text" : "password"} required placeholder="••••••••" value={loginPassword} onChange={e => setLoginPassword(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white rounded-xl pl-4 pr-11 py-3 text-sm text-stone-800 font-mono placeholder-stone-400 focus:outline-none transition-all" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 text-white font-extrabold py-3 rounded-xl text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]">
                    <Shield className="h-4 w-4" /> Enter Admin Portal
                  </button>
                </form>
                <button type="button" onClick={() => { setAuthMode("login"); setLoginRole("student"); setLoginError(""); }}
                  className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-700 transition-colors cursor-pointer mx-auto">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to public login
                </button>

                {/* Bottom links - Admin Login */}
                <p className="text-center text-[11px] text-stone-400 pt-1 flex items-center justify-center gap-2 flex-wrap">
                  <button type="button" onClick={() => setShowTerms(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Terms and Conditions</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowPrivacyPolicy(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Privacy Policy</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowAboutLoginModal(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">About CasaFinder</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowDevelopersModal(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Developers</button>
                </p>
              </div>
            ) : authMode === "forgot" ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-stone-800">Reset Password</h2>
                  <p className="text-stone-500 text-sm mt-1">Enter your username, email, or mobile number.</p>
                </div>
                {loginError && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600">⚠️ {loginError}</div>}
                {forgotSuccessMsg ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl">
                      <p className="font-bold text-emerald-700 text-sm">Password reset successful!</p>
                      <p className="text-xs text-emerald-600 mt-1">{forgotSuccessMsg}</p>
                    </div>
                    <button type="button" onClick={() => { setAuthMode("login"); if (forgotFoundUser) { setLoginUsername(forgotFoundUser.username); setLoginRole(forgotFoundUser.role); } setLoginPassword(""); setLoginError(""); setForgotFoundUser(null); setForgotQuery(""); setForgotSuccessMsg(""); }}
                      className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 hover:opacity-90 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer">
                      Log In with New Password 🚀
                    </button>
                  </div>
                ) : !forgotFoundUser ? (
                  <form onSubmit={handleSearchForgotAccount} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Username / Email / Mobile</label>
                      <input type="text" required placeholder="e.g. juan.student" value={forgotQuery} onChange={e => setForgotQuery(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-pink-500 focus:bg-white rounded-xl px-4 py-3 text-sm text-stone-800 placeholder-stone-400 focus:outline-none transition-all" />
                    </div>
                    <button type="submit" className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 hover:opacity-90 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]">
                      <Search className="h-4 w-4" /> {forgotOtpSending ? "Sending OTP..." : "Find Account"}
                    </button>
                  </form>
                ) : !forgotOtpVerified ? (
                  <form onSubmit={e => {
                    e.preventDefault();
                    if (forgotOtpEntered.trim() === forgotOtpCode) {
                      setForgotOtpVerified(true);
                      setLoginError("");
                    } else {
                      setLoginError("Invalid OTP code. Please check and try again.");
                    }
                  }} className="space-y-4">
                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-pink-500 flex items-center justify-center text-white font-bold shrink-0">{forgotFoundUser.name.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-stone-800">{forgotFoundUser.name}</p>
                        <p className="text-xs text-stone-500 font-mono">@{forgotFoundUser.username}</p>
                      </div>
                    </div>
                    {forgotFoundUser.email ? (
                      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-800">
                        📧 OTP sent to <strong>{forgotFoundUser.email.replace(/(.{2}).*(@.*)/, "$1***$2")}</strong>. Check your inbox.
                      </div>
                    ) : (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1.5">
                        <p className="font-bold flex items-center gap-1.5">📱 Demo SMS OTP
                          <span className="bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded text-[9px] font-black">FOR TESTING ONLY</span>
                        </p>
                        <p className="text-[10px] text-amber-600">Real SMS not yet available. Use this code to reset your password:</p>
                        <p className="font-mono text-2xl font-black text-amber-900 tracking-[0.4em] text-center py-1">{forgotOtpCode}</p>
                        <p className="text-[10px] text-amber-600">Would have been sent to: {forgotFoundUser.mobile?.replace(/(\d{4})\d+(\d{2})/, "$1****$2")}</p>
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Enter OTP Code</label>
                      <input type="text" required maxLength={6} placeholder="000000" value={forgotOtpEntered} onChange={e => setForgotOtpEntered(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-pink-500 focus:bg-white rounded-xl px-4 py-3 text-lg text-center font-mono text-stone-800 tracking-[0.5em] placeholder-stone-300 focus:outline-none transition-all" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setForgotFoundUser(null); setForgotOtpSent(false); setForgotOtpVerified(false); setForgotOtpEntered(""); setLoginError(""); }}
                        className="px-4 py-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 text-sm font-semibold rounded-xl cursor-pointer">Back</button>
                      <button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 hover:opacity-90 text-white font-bold py-3 rounded-xl text-sm cursor-pointer active:scale-[0.98]">
                        Verify OTP ✓
                      </button>
                    </div>
                    {forgotFoundUser.email && (
                      <button
                        type="button"
                        disabled={forgotResendCooldown > 0}
                        onClick={() => {
                          if (forgotResendCooldown > 0) return;
                          const otp = Math.floor(100000 + Math.random() * 900000).toString();
                          setForgotOtpCode(otp);
                          setForgotOtpEntered("");
                          setLoginError("");
                          emailjs.send(
                            import.meta.env.VITE_EMAILJS_SERVICE_ID,
                            import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
                            { to_email: forgotFoundUser.email, to_name: forgotFoundUser.name, passcode: otp, time: new Date(Date.now() + 10 * 60000).toLocaleTimeString() },
                            import.meta.env.VITE_EMAILJS_PUBLIC_KEY
                          ).then(() => {
                            setForgotResendCooldown(60);
                            const interval = setInterval(() => {
                              setForgotResendCooldown(prev => { if (prev <= 1) { clearInterval(interval); return 0; } return prev - 1; });
                            }, 1000);
                          }).catch(() => setLoginError("Failed to resend OTP. Please try again."));
                        }}
                        className={`w-full py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${forgotResendCooldown > 0 ? "text-stone-400 border-stone-200 cursor-not-allowed" : "text-blue-600 border-blue-200 hover:bg-blue-50"}`}
                      >
                        {forgotResendCooldown > 0 ? `⏳ Resend OTP in ${forgotResendCooldown}s` : "🔄 Resend OTP"}
                      </button>
                    )}
                  </form>
                ) : (
                  <form onSubmit={handleResetForgotPassword} className="space-y-4">
                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-pink-500 flex items-center justify-center text-white font-bold shrink-0">{forgotFoundUser.name.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-stone-800">{forgotFoundUser.name}</p>
                        <p className="text-xs text-stone-500 font-mono">@{forgotFoundUser.username}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">New Password</label>
                      <div className="relative">
                        <input type={showForgotNewPassword ? "text" : "password"} required placeholder="At least 3 characters" value={forgotNewPassword} onChange={e => setForgotNewPassword(e.target.value)}
                          className="w-full bg-stone-50 border border-stone-200 focus:border-pink-500 focus:bg-white rounded-xl pl-4 pr-11 py-3 text-sm text-stone-800 font-mono placeholder-stone-400 focus:outline-none transition-all" />
                        <button type="button" onClick={() => setShowForgotNewPassword(!showForgotNewPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer">
                          {showForgotNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Confirm Password</label>
                      <input type={showForgotNewPassword ? "text" : "password"} required placeholder="Must match" value={forgotConfirmPassword} onChange={e => setForgotConfirmPassword(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-pink-500 focus:bg-white rounded-xl px-4 py-3 text-sm text-stone-800 font-mono placeholder-stone-400 focus:outline-none transition-all" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setForgotFoundUser(null)} className="px-4 py-3 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 text-sm font-semibold rounded-xl cursor-pointer">Back</button>
                      <button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 hover:opacity-90 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]">
                        <Save className="h-4 w-4" /> Save Password
                      </button>
                    </div>
                  </form>
                )}
                <button type="button" onClick={() => { setAuthMode("login"); setLoginError(""); setForgotFoundUser(null); setForgotQuery(""); setForgotOtpSent(false); setForgotOtpVerified(false); setForgotOtpCode(""); setForgotOtpEntered(""); }}
                  className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-700 transition-colors cursor-pointer mx-auto">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to login
                </button>
              </div>

            ) : (
              <div className="space-y-3">
                {/* Header */}
                <div className="text-center pb-1">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                      <span className="text-white text-sm">🏠</span>
                    </div>
                    <span className="font-black text-lg text-stone-900">CasaFinder</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-stone-800">
                    {authMode === "signup"
                      ? (prefLanguage === "tagalog" ? "Gumawa ng Account" : "Create your account")
                      : (prefLanguage === "tagalog" ? "Maligayang pagbabalik! 👋" : "Welcome back! 👋")}
                  </h2>
                  <p className="text-stone-400 text-xs mt-0.5">
                    {authMode === "signup"
                      ? (prefLanguage === "tagalog" ? "Sumali sa CasaFinder Gumaca." : "Join CasaFinder Gumaca today.")
                      : (prefLanguage === "tagalog" ? "Mag-log in sa iyong account." : "Sign in to continue.")}
                  </p>
                </div>

                {/* Role Selector */}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => { setLoginRole("student"); setLoginError(""); }}
                    className={`py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border-2 ${loginRole === "student" ? "bg-pink-500 border-pink-400 text-white shadow-lg shadow-pink-500/30" : "bg-white border-stone-200 text-stone-500 hover:border-pink-300 hover:text-pink-600"}`}>
                    🎓 Tenant
                  </button>
                  <button type="button" onClick={() => { setLoginRole("landlord"); setLoginError(""); }}
                    className={`py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border-2 ${loginRole === "landlord" ? "bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/30" : "bg-white border-stone-200 text-stone-500 hover:border-blue-300 hover:text-blue-600"}`}>
                    🏠 Landlord
                  </button>
                </div>

                {loginError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                    <span>⚠️</span> {loginError}
                  </div>
                )}

                {/* Signup Email OTP Verification Step */}
                {signupOtpSent && signupPendingUser ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 text-center">
                      📧 {prefLanguage === "tagalog"
                        ? `Na-send ang code sa ${signupPendingUser.email}`
                        : `Code sent to ${signupPendingUser.email}`}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                        {prefLanguage === "tagalog" ? "Verification Code" : "Verification Code"}
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="• • • • • •"
                        value={signupOtpEntered}
                        onChange={e => { setSignupOtpEntered(e.target.value); setLoginError(""); }}
                        className="w-full px-4 py-3 rounded-2xl border-2 border-stone-200 focus:border-pink-400 text-lg font-mono tracking-[0.5em] text-center focus:outline-none transition-all bg-stone-50"
                      />
                    </div>
                    <button type="button" onClick={handleVerifySignupOtp}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 to-indigo-600 hover:opacity-90 text-white font-bold rounded-2xl text-sm shadow-lg shadow-pink-500/25 cursor-pointer active:scale-[0.98] transition-all">
                      ✅ {prefLanguage === "tagalog" ? "I-verify ang Code" : "Verify Code"}
                    </button>
                    <button type="button" onClick={handleResendSignupOtp} disabled={resendCooldown > 0}
                      className={`w-full py-2 text-xs font-semibold rounded-2xl border-2 transition-all cursor-pointer ${resendCooldown > 0 ? "text-stone-300 border-stone-100 cursor-not-allowed" : "text-blue-500 border-blue-100 hover:bg-blue-50 hover:border-blue-300"}`}>
                      {resendCooldown > 0 ? `⏳ Resend in ${resendCooldown}s` : `🔄 ${prefLanguage === "tagalog" ? "Magpadala ulit" : "Resend Code"}`}
                    </button>
                    <button type="button" onClick={() => { setSignupOtpSent(false); setSignupOtpCode(""); setSignupOtpEntered(""); setSignupPendingUser(null); setLoginError(""); setResendCooldown(0); }}
                      className="w-full py-2 text-xs text-stone-400 hover:text-stone-600 cursor-pointer">
                      ← {prefLanguage === "tagalog" ? "Bumalik sa Sign Up" : "Back to Sign Up"}
                    </button>
                  </div>
                ) : signupOtpSending ? (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-600 text-center">
                    ⏳ {prefLanguage === "tagalog" ? "Nagpapadala ng verification code..." : "Sending verification code..."}
                  </div>
                ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-2.5">
                  {authMode === "signup" && (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">📧</span>
                      <input type="text" required
                        placeholder={loginRole === "student" ? "Email or 09XXXXXXXXX" : "Email or 09XXXXXXXXX"}
                        value={signupEmail} onChange={e => setSignupEmail(e.target.value)}
                        className="w-full bg-stone-50 border-2 border-stone-200 focus:border-pink-400 rounded-2xl pl-9 pr-3 py-2.5 text-sm text-stone-800 placeholder-stone-300 focus:outline-none transition-all" />
                    </div>
                  )}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">👤</span>
                    <input type="text" required
                      placeholder={authMode === "signup" ? (loginRole === "student" ? "Create username e.g. juan.student" : "Create username e.g. nena.landlord") : "Username, email, or mobile"}
                      value={loginUsername} onChange={e => setLoginUsername(e.target.value)}
                      className="w-full bg-stone-50 border-2 border-stone-200 focus:border-pink-400 rounded-2xl pl-9 pr-3 py-2.5 text-sm text-stone-800 font-mono placeholder-stone-300 focus:outline-none transition-all" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Password</label>
                      {authMode === "login" && (
                        <button type="button" onClick={() => { setAuthMode("forgot"); setLoginError(""); setForgotQuery(loginUsername || ""); setForgotFoundUser(null); setForgotNewPassword(""); setForgotConfirmPassword(""); setForgotSuccessMsg(""); }}
                          className="text-xs text-pink-500 hover:text-pink-700 font-bold hover:underline cursor-pointer">{t("forgotPasswordLink")}</button>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔒</span>
                      <input type={showPassword ? "text" : "password"} required placeholder="••••••••"
                        value={loginPassword} onChange={e => setLoginPassword(e.target.value)}
                        className="w-full bg-stone-50 border-2 border-stone-200 focus:border-pink-400 rounded-2xl pl-9 pr-10 py-2.5 text-sm text-stone-800 font-mono placeholder-stone-300 focus:outline-none transition-all" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" disabled={!usersLoaded} className={`w-full bg-gradient-to-r from-pink-500 via-indigo-500 to-blue-500 hover:opacity-90 text-white font-extrabold py-3 rounded-2xl text-sm shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all ${!usersLoaded ? "opacity-70 cursor-not-allowed" : ""}`}>
                    {!usersLoaded ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Loading...</>
                    ) : authMode === "signup" ? (prefLanguage === "tagalog" ? "Gumawa ng Account 🚀" : "Create Account 🚀") : (prefLanguage === "tagalog" ? "Mag-log In 🚀" : "Log In 🚀")}
                  </button>
                </form>
                )} {/* closes signupOtpSent ternary */}

                {/* or browse first / guest */}
                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px bg-stone-200" />
                  <span className="text-[10px] text-stone-400 font-medium shrink-0">
                    {prefLanguage === "tagalog" ? "o mag-browse muna" : "or browse first"}
                  </span>
                  <div className="flex-1 h-px bg-stone-200" />
                </div>
                <button
                  type="button"
                  onClick={() => setUserSession({ role: "guest", name: "Guest", username: "guest" })}
                  className="w-full py-2.5 border-2 border-stone-200 hover:border-indigo-300 bg-white hover:bg-indigo-50 text-stone-600 hover:text-indigo-700 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
                >
                  👀 {prefLanguage === "tagalog" ? "Mag-browse bilang Guest" : "Continue as Guest"}
                  <span className="ml-auto text-[10px] text-stone-400 font-normal bg-stone-100 px-2 py-0.5 rounded-full">Browse only</span>
                </button>

                {/* Login/Signup toggle */}
                <p className="text-center text-xs text-stone-400">
                  {authMode === "signup" ? (
                    <>
                      {prefLanguage === "tagalog" ? "May account na? " : "Already have an account? "}
                      <button type="button" onClick={() => { setAuthMode("login"); setLoginUsername(""); setLoginPassword(""); setSignupEmail(""); setLoginError(""); }}
                        className="text-pink-600 font-bold hover:underline cursor-pointer">
                        {prefLanguage === "tagalog" ? "Mag-Log In" : "Log In"}
                      </button>
                      <br />
                      <button type="button" onClick={() => { setAuthMode("adminLogin"); setLoginUsername(""); setLoginPassword(""); setSignupEmail(""); setLoginError(""); }}
                        className="text-indigo-600 font-bold hover:underline cursor-pointer text-[11px] mt-1 inline-block">
                        🔐 {prefLanguage === "tagalog" ? "Admin Login" : "Log In for Admin"}
                      </button>
                    </>
                  ) : (
                    <>
                      {prefLanguage === "tagalog" ? "Wala pang account? " : "New here? "}
                      <button type="button" onClick={() => { setAuthMode("signup"); setLoginUsername(""); setLoginPassword(""); setSignupEmail(""); setLoginError(""); }}
                        className="text-pink-600 font-bold hover:underline cursor-pointer">
                        {prefLanguage === "tagalog" ? "Mag-Sign Up →" : "Sign Up →"}
                      </button>
                    </>
                  )}
                </p>

                {/* Terms · Privacy Policy · About — always visible at bottom */}
                <p className="text-center text-[11px] text-stone-400 flex items-center justify-center gap-2 flex-wrap pt-1 pb-1">
                  <button type="button" onClick={() => setShowTerms(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Terms and Conditions</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowPrivacyPolicy(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Privacy Policy</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowAboutLoginModal(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">About CasaFinder</button>
                  <span className="text-stone-300">·</span>
                  <button type="button" onClick={() => setShowDevelopersModal(true)} className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer transition-colors">Developers</button>
                </p>

              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modals available on login screen */}
      {showTerms && <TermsModal
        isOpen={showTerms}
        onAccept={() => setShowTerms(false)}
        onDecline={() => setShowTerms(false)}
      />}
      {showPrivacyPolicy && <PrivacyPolicyModal
        isOpen={showPrivacyPolicy}
        onClose={() => setShowPrivacyPolicy(false)}
      />}
      {showAboutModal && <AboutModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        prefLanguage={prefLanguage}
        userRole="guest"
      />}
      {showAboutLoginModal && <AboutLoginModal
        isOpen={showAboutLoginModal}
        onClose={() => setShowAboutLoginModal(false)}
      />}
      {showDevelopersModal && <DevelopersModal
        isOpen={showDevelopersModal}
        onClose={() => setShowDevelopersModal(false)}
      />}
      </>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-[#faf9f6] dark:bg-black text-stone-900 dark:text-stone-100 font-sans flex flex-col antialiased">
      {/* Dynamic Header Navigation */}
      {/* Top Navigation Bar */}
      <nav className="bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-900 border-b border-purple-700/30 px-4 sm:px-6 py-2.5 sticky top-0 z-50 shadow-lg shadow-purple-950/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            {[
              { label: "Home", onClick: () => window.scrollTo({ top: 0, behavior: "smooth" }), mobileHide: false },
              { label: "Features", onClick: () => setNavInfoSection("features"), mobileHide: false },
              { label: "How it works", onClick: () => setNavInfoSection("how-it-works"), mobileHide: false },
              { label: "Who it's for", onClick: () => setNavInfoSection("who-its-for"), mobileHide: false },
            ].map((item, i) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`px-2 py-1 text-[10px] sm:px-3.5 sm:py-1.5 sm:text-[13px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  i === 0
                    ? "text-white bg-white/20 border border-white/25 shadow-sm"
                    : "text-purple-200 hover:text-white hover:bg-white/15"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={isGuest ? () => setUserSession(null) : () => handleOpenProfileTab("profile")}
            className="bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-stone-900 font-bold text-xs sm:text-sm px-2.5 sm:px-4 py-1.5 rounded-lg transition-all active:scale-95 shadow-md shadow-amber-500/40 flex items-center gap-1.5 max-w-[90px] sm:max-w-none"
          >
            {isGuest ? "Sign In" : (
              <>
                <span className="sm:hidden truncate">{userSession.name.split(" ")[0]}</span>
                <span className="hidden sm:inline truncate">{userSession.name}</span>
              </>
            )}
          </button>
        </div>
      </nav>

      <header className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-3 sm:py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
          {/* Logo & Role Subheading */}
          <div className="flex items-center justify-between w-full md:w-auto gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Header avatar: shows uploaded photo or emoji fallback */}
              {userSession.avatar && (userSession.avatar.startsWith("data:image/") || userSession.avatar.startsWith("http")) ? (
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl overflow-hidden border-2 border-pink-400 shadow-md shadow-pink-500/20 shrink-0">
                  <img
                    src={userSession.avatar}
                    alt={userSession.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="h-9 w-9 sm:h-10 sm:w-10 bg-gradient-to-tr from-pink-500 via-pink-600 to-blue-600 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg sm:text-xl shadow-md shadow-pink-500/20 shrink-0">
                  {userSession.avatar || (userSession.role === "student" ? "🎓" : userSession.role === "landlord" ? "🏠" : "🛡️")}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-stone-950 dark:text-stone-100 flex items-center gap-1.5">
                    <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">CasaFinder</span>
                    <span className={`text-[8px] sm:text-[9px] font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-md border ${userSession.role === "student"
                      ? "text-pink-700 dark:text-pink-300 bg-pink-100 dark:bg-pink-950/80 border-pink-300 dark:border-pink-800"
                      : userSession.role === "landlord"
                        ? "text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/80 border-blue-300 dark:border-blue-800"
                        : "text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 border-amber-300 dark:border-amber-800"
                      }`}>
                      {userSession.role === "student" ? t("studentRole") : userSession.role === "landlord" ? t("landlordRole") : userSession.role === "admin" ? "System Admin 🛡️" : "Guest 👀"}
                    </span>
                  </h1>
                </div>
                <p className="text-[11px] sm:text-xs text-stone-600 dark:text-stone-300 font-semibold mt-0.5">
                  {t("hello")} <span className="font-bold text-stone-900 dark:text-stone-100">{userSession.name}</span> • Gumaca Housing Page
                </p>
              </div>
            </div>
            <div className="md:hidden flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowAboutModal(true)}
                className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-stone-800 dark:to-stone-800 hover:from-pink-100 hover:to-purple-100 text-stone-800 dark:text-stone-100 border border-pink-200/70 dark:border-stone-700 rounded-xl p-2.5 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-95"
                title="About CasaFinder"
              >
                <Info className="h-4 w-4 text-pink-600 dark:text-pink-400" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenProfileTab("menu")}
                className="bg-gradient-to-r from-pink-50 to-blue-50 dark:from-stone-800 dark:to-stone-800 hover:from-pink-100 hover:to-blue-100 text-stone-800 dark:text-stone-100 border border-pink-200/70 dark:border-stone-700 rounded-xl p-2.5 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-95"
                title="Settings"
              >
                <UserCog className="h-4 w-4 text-pink-600 dark:text-pink-400" />
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 border border-stone-200 dark:border-stone-700 rounded-xl p-2.5 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-95"
                title={t("logOut")}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Header Buttons & Desktop Menu */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
            {/* Desktop Profile & Settings Direct Button */}
            <div className="hidden md:flex items-center gap-1.5">
              {/* About CasaFinder Button - Right beside Profile info button */}
              <button
                type="button"
                onClick={() => setShowAboutModal(true)}
                className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-stone-800 dark:to-stone-800 hover:from-pink-100 hover:to-purple-100 text-stone-800 dark:text-stone-100 border border-pink-200/70 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                title="About CasaFinder"
              >
                <Info className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                <span>About CasaFinder</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenProfileTab("menu")}
                className="bg-gradient-to-r from-pink-50 to-blue-50 dark:from-stone-800 dark:to-stone-800 hover:from-pink-100 hover:to-blue-100 text-stone-800 dark:text-stone-100 border border-pink-200/70 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                title="Settings"
              >
                <UserCog className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                <span>{prefLanguage === "tagalog" ? "Settings" : "Settings"}</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-stone-600 dark:text-stone-300 hover:text-rose-600 dark:hover:text-rose-400 border border-stone-200 dark:border-stone-700 rounded-xl p-2 transition-all flex items-center justify-center cursor-pointer shadow-2xs active:scale-95"
                title={t("logOut")}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            {userSession.role === "landlord" && (
              isLandlordApproved ? (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl py-2 px-3.5 sm:px-4 text-xs font-bold hover:from-pink-600 hover:to-rose-700 transition-all flex items-center gap-1.5 shadow-md shadow-pink-500/20 cursor-pointer w-full sm:w-auto justify-center active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  {t("postProperty")}
                </button>
              ) : (
                <div className={`flex items-center gap-2 rounded-xl py-2 px-3.5 text-xs font-bold w-full sm:w-auto justify-center border ${currentUserAccountStatus === "rejected"
                  ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                  : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                  }`}>
                  {currentUserAccountStatus === "rejected" ? (
                    <><AlertTriangle className="h-4 w-4 shrink-0" /><span>Account Rejected</span></>
                  ) : (
                    <><Loader2 className="h-4 w-4 shrink-0 animate-spin" /><span>Pending Admin Approval</span></>
                  )}
                </div>
              )
            )}
            <button
              type="button"
              onClick={() => setShowMapPage(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl py-1.5 px-3 sm:py-2 sm:px-3.5 sm:px-4 text-xs font-bold hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center gap-1.5 shadow-md shadow-blue-500/20 cursor-pointer w-auto justify-center active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">{t("tabMap")}</span>
              <span className="sm:hidden">Map 🗺️</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex flex-col space-y-5">

        {/* Search Panel - Only visible for Students */}
        {userSession.role === "student" && (
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-4 sm:p-5 shadow-xl shadow-stone-200/20 dark:shadow-black/20 space-y-3 sm:space-y-4 transition-all">
            {/* Header / Mobile Toggle Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2.5 sm:pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
                  <span>{prefLanguage === "tagalog" ? "Maghanap at I-filter" : "Search & Filter"}</span>
                </h3>
                <span className="text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-bold px-2 py-0.5 rounded-full">
                  {processedProperties.length} {processedProperties.length === 1 ? (prefLanguage === "tagalog" ? "Tuluyan" : "House") : (prefLanguage === "tagalog" ? "Mga Tuluyan" : "Houses")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {(boardingHouseSearchQuery || barangaySearchQuery || barangayInput !== "All" || typeInput !== "All" || priceInput !== "All" || amenityGenderInput !== "All") && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-stone-400 dark:text-stone-500 hover:text-red-500 text-[10px] sm:text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    <span className="hidden xs:inline">{t("resetFilters")}</span>
                  </button>
                )}

                {/* Mobile Expand / Shrink Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsMobileSearchExpanded(!isMobileSearchExpanded)}
                  className="sm:hidden bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>{isMobileSearchExpanded ? t("collapse") : t("filterOptions")}</span>
                  {isMobileSearchExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
              </div>
            </div>

            {/* Mobile Fast Search Bar (Always visible on mobile when collapsed) */}
            <div className="sm:hidden">
              <div className="relative">
                <input
                  type="text"
                  value={boardingHouseSearchQuery}
                  onChange={(e) => setBoardingHouseSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl pl-8 pr-8 py-2 text-[11px] text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 shadow-2xs"
                />
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                {boardingHouseSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setBoardingHouseSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-0.5 rounded-full"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Full Filters Grid - Collapsible on Mobile, always expanded on Desktop */}
            <div className={`grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-3 items-end ${isMobileSearchExpanded ? "grid" : "hidden sm:grid"
              }`}>
              {/* 1. Boarding House Search Bar (Typing) */}
              <div className="col-span-2 sm:col-span-2 lg:col-span-2 flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Home className="h-3 w-3 text-pink-600 dark:text-pink-400" />
                    {prefLanguage === "tagalog" ? "Pangalan ng Tuluyan" : "Boarding House Search"}
                  </span>
                  <span className="text-[9px] text-stone-400 font-normal">{prefLanguage === "tagalog" ? "I-type ang pangalan" : "Type house name"}</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={boardingHouseSearchQuery}
                    onChange={(e) => setBoardingHouseSearchQuery(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl pl-8 pr-8 py-1.5 sm:py-2 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 transition-all shadow-2xs"
                  />
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                  {boardingHouseSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setBoardingHouseSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 2. Barangay Search Bar (Typing) */}
              <div className="col-span-2 sm:col-span-2 lg:col-span-1 flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-pink-600 dark:text-pink-400" />
                    {t("filterBarangay")}
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    list="barangay-suggestions"
                    value={barangaySearchQuery}
                    onChange={(e) => {
                      setBarangaySearchQuery(e.target.value);
                      setBarangayInput(e.target.value);
                    }}
                    placeholder={prefLanguage === "tagalog" ? "Mag-type ng barangay..." : "Type barangay..."}
                    className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl pl-8 pr-8 py-1.5 sm:py-2 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 transition-all shadow-2xs"
                  />
                  <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
                  {barangaySearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setBarangaySearchQuery("");
                        setBarangayInput("All");
                        setActiveBarangay("All");
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <datalist id="barangay-suggestions">
                    <option value={t("allBarangays")} />
                    {GUMACA_BARANGAYS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* 3. Property Type Selector */}
              <div className="col-span-1 flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 truncate">
                  {t("filterType")}
                </label>
                <select
                  value={typeInput}
                  onChange={(e) => setTypeInput(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-2 py-1.5 sm:py-2 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 cursor-pointer shadow-2xs truncate"
                >
                  <option value="All">{t("allTypes")}</option>
                  <option value="Boarding House">{t("typeBoardingHouse")}</option>
                  <option value="Apartment">{t("typeApartment")}</option>
                  <option value="Others">{t("typeOthers")}</option>
                </select>
              </div>

              {/* 4. Amenities / Gender Filter */}
              <div className="col-span-1 flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 truncate">
                  {prefLanguage === "tagalog" ? "Uri ng Kasarian" : "Gender Type"}
                </label>
                <select
                  value={amenityGenderInput}
                  onChange={(e) => setAmenityGenderInput(e.target.value as "All" | "Both" | "Girls Only" | "Boys Only")}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-2 py-1.5 sm:py-2 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 cursor-pointer shadow-2xs truncate"
                >
                  <option value="All">{prefLanguage === "tagalog" ? "Lahat" : "All Types"}</option>
                  <option value="Girls Only">{prefLanguage === "tagalog" ? "Pang-babae 👧" : "Girls Only 👧"}</option>
                  <option value="Boys Only">{prefLanguage === "tagalog" ? "Pang-lalaki 👦" : "Boys Only 👦"}</option>
                  <option value="Both">{prefLanguage === "tagalog" ? "Co-ed 🚻" : "Both / Co-ed 🚻"}</option>
                </select>
              </div>

              {/* 5. Max Price & Filter Button */}
              <div className="col-span-2 sm:col-span-1 flex flex-col space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {t("filterBudget")}
                </label>
                <select
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-2 py-1.5 sm:py-2 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white dark:focus:bg-stone-900 cursor-pointer font-mono shadow-2xs"
                >
                  <option value="All">{prefLanguage === "tagalog" ? "Kahit Anong Presyo" : "Any Price"}</option>
                  <option value="under1500">{prefLanguage === "tagalog" ? "Mababa sa ₱1,500" : "Under ₱1,500"}</option>
                  <option value="1500-3000">₱1,500 – ₱3,000</option>
                  <option value="3000-5000">₱3,000 – ₱5,000</option>
                  <option value="5000-10000">₱5,000 – ₱10,000</option>
                  <option value="above10000">{prefLanguage === "tagalog" ? "Higit sa ₱10,000" : "Above ₱10,000"}</option>
                </select>
              </div>
            </div>

            {/* Filter Action Button Row */}
            <div className={`flex items-center justify-between pt-1 gap-2 ${isMobileSearchExpanded ? "flex" : "hidden sm:flex"
              }`}>
              <div className="flex items-center gap-2">
                {/* Sort selector */}
                <select
                  value={activeSortBy}
                  onChange={e => setActiveSortBy(e.target.value as typeof activeSortBy)}
                  className="bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-[11px] font-semibold rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-pink-400 cursor-pointer"
                >
                  <option value="price_desc">💰 Price: High to Low</option>
                  <option value="price_asc">💰 Price: Low to High</option>
                  <option value="top_rated">⭐ Top Rated</option>
                  <option value="most_reviewed">💬 Most Reviewed</option>
                </select>

                <span className="text-[10px] sm:text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                  {t("showingResults")} <strong className="text-pink-600 dark:text-pink-400 font-bold">{processedProperties.length}</strong> {processedProperties.length === 1 ? t("boardingHouse") : t("boardingHouses")}
                </span>
              </div>

              <button
                type="button"
                onClick={handleSearch}
                disabled={isSearchLoading}
                className={`bg-gradient-to-r from-pink-500 via-pink-600 to-blue-600 hover:from-pink-600 hover:to-blue-700 text-white rounded-xl py-1.5 sm:py-2 px-4 sm:px-5 text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-pink-500/20 ${isSearchLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer active:scale-95'} shrink-0`}
              >
                {isSearchLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{prefLanguage === "tagalog" ? "Naghahanap..." : "Searching..."}</span>
                  </>
                ) : (
                  <>
                    <Filter className="h-3.5 w-3.5" />
                    <span>{t("searchBtn")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Admin Moderation Bar */}
        {userSession?.role === "admin" && (
          <div className="bg-[#0f1117] border border-white/10 rounded-2xl shadow-xl mb-5 overflow-hidden">

            {/* Header */}
            <div className="px-3 sm:px-5 pt-3 sm:pt-5 pb-3 sm:pb-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xs sm:text-sm leading-tight">Admin Control Center</h3>
                  <p className="text-[10px] text-stone-400 mt-0.5 hidden sm:block">Manage listings and landlord accounts for CasaFinder Gumaca</p>
                </div>
              </div>
              {/* View switcher pill */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-1 gap-1 w-full sm:w-auto overflow-x-auto">
                <button type="button" onClick={() => setAdminView("listings")}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${adminView === "listings" ? "bg-amber-500 text-stone-900 shadow-sm" : "text-stone-400 hover:text-white hover:bg-white/10"}`}>
                  <Home className="h-3.5 w-3.5" /> Listings
                </button>
                <button type="button" onClick={() => { setAdminView("accounts"); setSelectedLandlords([]); }}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${adminView === "accounts" ? "bg-amber-500 text-stone-900 shadow-sm" : "text-stone-400 hover:text-white hover:bg-white/10"}`}>
                  <Users className="h-3.5 w-3.5" /> Accounts
                  {registeredUsers.filter(u => u.role === "landlord" && (u.accountStatus === "pending" || !u.accountStatus)).length > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-500 text-white rounded-full text-[10px] font-black leading-none">
                      {registeredUsers.filter(u => u.role === "landlord" && (u.accountStatus === "pending" || !u.accountStatus)).length}
                    </span>
                  )}
                </button>
                <button type="button" onClick={() => setAdminView("analytics")}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${adminView === "analytics" ? "bg-amber-500 text-stone-900 shadow-sm" : "text-stone-400 hover:text-white hover:bg-white/10"}`}>
                  📊 <span className="hidden sm:inline">Analytics</span>
                </button>
                <button type="button" onClick={() => setAdminView("activitylog")}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${adminView === "activitylog" ? "bg-amber-500 text-stone-900 shadow-sm" : "text-stone-400 hover:text-white hover:bg-white/10"}`}>
                  📋 <span className="hidden sm:inline">Activity Log</span>
                  {activityLog.length > 0 && <span className="px-1.5 py-0.5 bg-white/20 text-white rounded-full text-[10px] font-black leading-none">{activityLog.length}</span>}
                </button>
              </div>
            </div>

            {adminView === "listings" && (
              <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                {/* Stats row */}
                <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                  {[
                    { label: "Pending", count: propertiesList.filter(p => p.approvalStatus === "pending").length, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", filter: "pending" as const },
                    { label: "Approved", count: propertiesList.filter(p => p.approvalStatus === "approved" || !p.approvalStatus).length, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", filter: "approved" as const },
                    { label: "Rejected", count: propertiesList.filter(p => p.approvalStatus === "rejected").length, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", filter: "rejected" as const },
                    { label: "All", count: propertiesList.length, color: "text-stone-300", bg: "bg-white/5 border-white/10", filter: "all" as const },
                  ].map(s => (
                    <button
                      key={s.filter}
                      type="button"
                      onClick={() => setAdminTabFilter(s.filter)}
                      className={`p-2 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${s.bg} ${adminTabFilter === s.filter ? "ring-2 ring-white/20 scale-[1.02]" : "hover:brightness-125"}`}
                    >
                      <p className={`text-lg sm:text-2xl font-black leading-none ${s.color}`}>{s.count}</p>
                      <p className="text-[9px] sm:text-[11px] text-stone-400 font-semibold mt-1">{s.label}</p>
                    </button>
                  ))}
                </div>

                {/* Tools row */}
                <div className="flex items-center gap-2 pt-1 border-t border-white/10">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 mr-1 hidden sm:block">Tools:</p>
                  <button type="button" onClick={handleSeedListings} className="px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20">
                    🌱 Seed Demo
                  </button>
                  <button type="button" onClick={handleClearAllListings} className="px-2 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20">
                    🗑️ Clear All
                  </button>
                </div>
              </div>
            )}

            {adminView === "accounts" && (
              <div className="p-3 sm:p-4 space-y-3">
                {/* Account stats */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { label: "Pending Review", count: registeredUsers.filter(u => u.role === "landlord" && (u.accountStatus === "pending" || !u.accountStatus)).length, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20", hoverBg: "hover:bg-amber-500/20", status: "pending" as const },
                    { label: "Approved", count: registeredUsers.filter(u => u.role === "landlord" && u.accountStatus === "approved").length, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20", hoverBg: "hover:bg-emerald-500/20", status: "approved" as const },
                    { label: "Rejected", count: registeredUsers.filter(u => u.role === "landlord" && u.accountStatus === "rejected").length, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", hoverBg: "hover:bg-red-500/20", status: "rejected" as const },
                  ].map(s => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => {
                        // Switch to landlord filter and set status filter
                        setAdminAccountRoleFilter("landlord");
                        setAdminAccountStatusFilter(adminAccountStatusFilter === s.status ? "all" : s.status);
                      }}
                      className={`p-2 sm:p-3 rounded-xl border ${s.bg} ${s.hoverBg} flex flex-col items-center justify-center min-h-[70px] transition-all cursor-pointer active:scale-95 ${adminAccountStatusFilter === s.status ? 'ring-2 ring-offset-2 ring-offset-stone-950 ring-white/30' : ''}`}
                      title={`Click to filter ${s.label.toLowerCase()} landlords`}
                    >
                      <p className={`text-xl sm:text-2xl font-black leading-none ${s.color}`}>{s.count}</p>
                      <p className="text-[10px] sm:text-[11px] text-stone-400 font-semibold mt-1 text-center leading-tight">{s.label}</p>
                    </button>
                  ))}
                </div>

                {/* Role filter tabs */}
                <div className="flex gap-1.5 flex-wrap mt-1">
                  {([
                    { key: "all", label: `All (${registeredUsers.length})` },
                    { key: "student", label: `Students (${registeredUsers.filter(u => u.role === "student").length})` },
                    { key: "landlord", label: `Landlords (${registeredUsers.filter(u => u.role === "landlord").length})` },
                    { key: "admin", label: `Admins (${registeredUsers.filter(u => u.role === "admin").length})` },
                  ] as const).map(({ key, label }) => (
                    <button key={key} type="button"
                      onClick={() => {
                        setAdminAccountRoleFilter(key);
                        // Reset status filter when changing role
                        if (key !== "landlord") setAdminAccountStatusFilter("all");
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer border ${adminAccountRoleFilter === key ? "bg-indigo-600 text-white border-indigo-500" : "bg-white/5 text-stone-400 border-white/10 hover:bg-white/10 hover:text-white"}`}>
                      {label}
                    </button>
                  ))}
                  {adminAccountStatusFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => setAdminAccountStatusFilter("all")}
                      className="px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer border bg-white/5 text-amber-400 border-amber-500/30 hover:bg-amber-500/20 flex items-center gap-1"
                      title="Clear status filter"
                    >
                      <span>Filtering: {adminAccountStatusFilter}</span>
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Bulk actions bar — landlords only */}
                {adminAccountRoleFilter === "landlord" && registeredUsers.filter(u => u.role === "landlord").length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-white/10">
                    <button type="button"
                      onClick={() => {
                        const all = registeredUsers.filter(u => u.role === "landlord").map(u => u.username);
                        setSelectedLandlords(prev => prev.length === all.length ? [] : all);
                      }}
                      className="px-3 py-1.5 bg-white/5 border border-white/15 hover:bg-white/10 text-stone-300 text-[11px] font-bold rounded-lg transition-all cursor-pointer">
                      {selectedLandlords.length === registeredUsers.filter(u => u.role === "landlord").length ? "Deselect All" : "Select All"}
                    </button>
                    {selectedLandlords.length > 0 && (
                      <>
                        <span className="text-[11px] text-stone-400">{selectedLandlords.length} selected</span>
                        <button type="button"
                          onClick={() => { selectedLandlords.forEach(u => handleApproveLandlordAccount(u)); setSelectedLandlords([]); }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer active:scale-95">
                          ✅ Approve Selected
                        </button>
                        <button type="button"
                          onClick={() => { selectedLandlords.forEach(u => handleRejectLandlordAccount(u)); setSelectedLandlords([]); }}
                          className="px-3 py-1.5 bg-white/5 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-bold rounded-lg transition-all cursor-pointer active:scale-95">
                          ❌ Reject Selected
                        </button>
                      </>
                    )}
                  </div>
                )}

                {/* Users list */}
                {(() => {
                  let filtered = registeredUsers.filter(u =>
                    adminAccountRoleFilter === "all" ? true : u.role === adminAccountRoleFilter
                  );
                  
                  // Apply status filter for landlords
                  if (adminAccountStatusFilter !== "all") {
                    filtered = filtered.filter(u => {
                      if (u.role !== "landlord") return true; // Don't filter non-landlords
                      const status = u.accountStatus || "pending";
                      return status === adminAccountStatusFilter;
                    });
                  }
                  
                  if (filtered.length === 0) return (
                    <div className="py-8 text-center">
                      <p className="text-stone-500 text-xs italic">No users found.</p>
                    </div>
                  );
                  return (
                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {filtered.map(u => {
                        const status = u.accountStatus || "pending";
                        const isSelected = selectedLandlords.includes(u.username);
                        const roleBadge = u.role === "admin" ? "bg-violet-500/20 text-violet-300 border-violet-500/30"
                          : u.role === "landlord" ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                          : "bg-sky-500/20 text-sky-300 border-sky-500/30";
                        return (
                          <div key={u.username} className={`flex flex-col gap-2.5 rounded-lg px-3 py-3 transition-all ${status === "pending" && u.role === "landlord"
                            ? "bg-amber-900/20 border border-amber-700/50"
                            : status === "rejected"
                              ? "bg-red-900/20 border border-red-700/50"
                              : "bg-stone-800/50 border border-stone-700/50"
                            }`}>
                            {/* Top row: Avatar + Name + Role */}
                            <div className="flex items-center gap-2.5">
                              <div className="h-11 w-11 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                {u.avatar && (u.avatar.startsWith("data:image/") || u.avatar.startsWith("http")) ? (
                                  <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span>{u.avatar || u.name.charAt(0)}</span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-sm font-bold text-stone-100 truncate">{u.name}</p>
                                  <span className="text-stone-400 text-sm">•</span>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${roleBadge} capitalize`}>{u.role}</span>
                                </div>
                                <p className="text-xs text-stone-400 font-mono truncate">@{u.username}</p>
                              </div>
                            </div>

                            {/* Bottom row: Action buttons */}
                            {u.role === "landlord" && (
                              <div className="flex items-center gap-2">
                                {status === "approved" ? (
                                  <button type="button"
                                    onClick={() => {
                                      showNotif({
                                        type: "error",
                                        title: "Reject Account?",
                                        message: `Account: ${u.name} (@${u.username})`,
                                        inputLabel: "Reason for rejection",
                                        inputPlaceholder: "e.g. Incomplete documents, invalid permits...",
                                        inputRequired: true,
                                        confirmLabel: "Reject",
                                        cancelLabel: "Cancel",
                                        onConfirm: (reason) => handleRejectLandlordAccount(u.username, reason),
                                      });
                                    }}
                                    className="flex-1 py-2 bg-red-600/20 hover:bg-red-600 border border-red-600/50 text-red-200 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95">
                                    Reject
                                  </button>
                                ) : status === "rejected" ? (
                                  <button type="button"
                                    onClick={() => handleApproveLandlordAccount(u.username)}
                                    className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-600/50 text-emerald-200 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95">
                                    Approve
                                  </button>
                                ) : (
                                  <>
                                    <button type="button"
                                      onClick={() => handleApproveLandlordAccount(u.username)}
                                      className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-600/50 text-emerald-200 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95">
                                      Approve
                                    </button>
                                    <button type="button"
                                      onClick={() => {
                                        showNotif({
                                          type: "error",
                                          title: "Reject Account?",
                                          message: `Account: ${u.name} (@${u.username})`,
                                          inputLabel: "Reason for rejection",
                                          inputPlaceholder: "e.g. Incomplete documents, invalid permits...",
                                          inputRequired: true,
                                          confirmLabel: "Reject",
                                          cancelLabel: "Cancel",
                                          onConfirm: (reason) => handleRejectLandlordAccount(u.username, reason),
                                        });
                                      }}
                                      className="flex-1 py-2 bg-red-600/20 hover:bg-red-600 border border-red-600/50 text-red-200 hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95">
                                      Reject
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ANALYTICS TAB */}
            {adminView === "analytics" && (
              <div className="p-4 space-y-4">
                {/* Overview stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Total Listings", value: propertiesList.length, color: "text-amber-400", icon: "🏠" },
                    { label: "Total Users", value: registeredUsers.length, color: "text-blue-400", icon: "👥" },
                    { label: "Landlords", value: registeredUsers.filter(u => u.role === "landlord").length, color: "text-indigo-400", icon: "🏢" },
                    { label: "Tenants", value: registeredUsers.filter(u => u.role === "student").length, color: "text-pink-400", icon: "🎓" },
                  ].map(s => (
                    <div key={s.label} className="p-3 rounded-xl border bg-white/5 border-white/10">
                      <p className="text-lg">{s.icon}</p>
                      <p className={`text-2xl font-black leading-none mt-1 ${s.color}`}>{s.value}</p>
                      <p className="text-[11px] text-stone-400 font-semibold mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Listings breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Listings by Status</p>
                    {[
                      { label: "Approved", count: propertiesList.filter(p => p.approvalStatus === "approved" || !p.approvalStatus).length, color: "bg-emerald-500" },
                      { label: "Pending", count: propertiesList.filter(p => p.approvalStatus === "pending").length, color: "bg-amber-500" },
                      { label: "Rejected", count: propertiesList.filter(p => p.approvalStatus === "rejected").length, color: "bg-red-500" },
                    ].map(s => (
                      <div key={s.label} className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-300 w-16 shrink-0">{s.label}</span>
                        <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                          <div className={`h-full ${s.color} rounded-full`} style={{ width: propertiesList.length > 0 ? `${(s.count / propertiesList.length) * 100}%` : "0%" }} />
                        </div>
                        <span className="text-[11px] text-stone-400 font-mono w-6 text-right shrink-0">{s.count}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Accounts by Status</p>
                    {[
                      { label: "Approved", count: registeredUsers.filter(u => u.role === "landlord" && u.accountStatus === "approved").length, color: "bg-emerald-500" },
                      { label: "Pending", count: registeredUsers.filter(u => u.role === "landlord" && (u.accountStatus === "pending" || !u.accountStatus)).length, color: "bg-amber-500" },
                      { label: "Rejected", count: registeredUsers.filter(u => u.role === "landlord" && u.accountStatus === "rejected").length, color: "bg-red-500" },
                    ].map(s => (
                      <div key={s.label} className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-300 w-16 shrink-0">{s.label}</span>
                        <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
                          <div className={`h-full ${s.color} rounded-full`} style={{ width: registeredUsers.filter(u => u.role === "landlord").length > 0 ? `${(s.count / registeredUsers.filter(u => u.role === "landlord").length) * 100}%` : "0%" }} />
                        </div>
                        <span className="text-[11px] text-stone-400 font-mono w-6 text-right shrink-0">{s.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price + reviews stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">Avg. Listing Price</p>
                    <p className="text-xl font-black text-emerald-400">
                      {propertiesList.length > 0
                        ? `₱${Math.round(propertiesList.reduce((a, p) => a + p.price, 0) / propertiesList.length).toLocaleString()}`
                        : "—"}
                    </p>
                    <p className="text-[10px] text-stone-500 mt-0.5">per month</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">Total Reviews</p>
                    <p className="text-xl font-black text-pink-400">
                      {propertiesList.reduce((a, p) => a + (p.reviews?.length || 0), 0)}
                    </p>
                    <p className="text-[10px] text-stone-500 mt-0.5">across all listings</p>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">Most Reviewed</p>
                    {(() => {
                      const top = [...propertiesList].sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0))[0];
                      return top
                        ? <><p className="text-xs font-bold text-white truncate">{top.title}</p><p className="text-[10px] text-stone-400">{top.reviews?.length || 0} reviews</p></>
                        : <p className="text-[10px] text-stone-500 italic">No listings yet</p>;
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVITY LOG TAB */}
            {adminView === "activitylog" && (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Recent Actions ({activityLog.length})</p>
                  {activityLog.length > 0 && (
                    <button type="button" onClick={() => { setActivityLog([]); localStorage.removeItem("casafinder_activity_log"); }}
                      className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-[10px] font-bold rounded-lg cursor-pointer transition-all">
                      Clear Log
                    </button>
                  )}
                </div>
                {activityLog.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-stone-500 text-xs italic">No activity recorded yet.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
                    {activityLog.map(log => (
                      <div key={log.id} className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-base shrink-0 mt-0.5">
                          {log.type === "approve" ? "✅" : log.type === "reject" ? "❌" : log.type === "seed" ? "🌱" : log.type === "clear" ? "🗑️" : "🗑️"}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white">{log.action}</p>
                          <p className="text-[10px] text-stone-400 truncate">Target: <span className="text-stone-300">{log.target}</span></p>
                          <p className="text-[10px] text-stone-500">by {log.actor} · {log.timestamp}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Landlord Account Status Banner */}
        {userSession?.role === "landlord" && !isLandlordApproved && (
          <div className={`rounded-2xl p-4 mb-4 border-2 flex items-start gap-3 shadow-sm ${currentUserAccountStatus === "rejected"
            ? "bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-700"
            : "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700"
            }`}>
            <div className={`p-2 rounded-xl shrink-0 ${currentUserAccountStatus === "rejected"
              ? "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400"
              : "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400"
              }`}>
              {currentUserAccountStatus === "rejected"
                ? <AlertTriangle className="h-5 w-5" />
                : <Loader2 className="h-5 w-5 animate-spin" />
              }
            </div>
            <div className="flex-1 min-w-0">
              {currentUserAccountStatus === "rejected" ? (
                <>
                  <p className="text-sm font-extrabold text-red-800 dark:text-red-300">
                    {prefLanguage === "tagalog" ? "Na-reject ang iyong account" : "Your account has been rejected"}
                  </p>
                  <p className="text-xs text-red-700 dark:text-red-400 mt-0.5 leading-relaxed">
                    {prefLanguage === "tagalog"
                      ? "Hindi ka makakapag-post ng listing. Makipag-ugnayan sa Admin para sa karagdagang impormasyon."
                      : "You cannot post listings. Please contact the LGU Housing Admin for more information."}
                  </p>
                  {(() => {
                    const reason = registeredUsers.find(u => u.username === userSession?.username)?.rejectionReason;
                    return reason ? (
                      <div className="mt-2 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl px-3 py-2">
                        <p className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-0.5">Reason:</p>
                        <p className="text-xs text-red-800 dark:text-red-300">{reason}</p>
                      </div>
                    ) : null;
                  })()}
                </>
              ) : (
                <>
                  <p className="text-sm font-extrabold text-amber-800 dark:text-amber-300">
                    {prefLanguage === "tagalog" ? "Hinihintay ang Approval ng Admin" : "Account Pending Admin Approval"}
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5 leading-relaxed">
                    {prefLanguage === "tagalog"
                      ? "Ang iyong landlord account ay kasalukuyang nire-review ng LGU Housing Admin. Hindi ka muna makakapag-post ng listing hangga't hindi ito inaaprubahan."
                      : "Your landlord account is currently under review by the LGU Housing Admin. You cannot post listings until your account is approved."}
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Landlord View Navigation Bar */}
        {userSession?.role === "landlord" && (
          showLandlordBoard ? (
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-stone-900 text-white rounded-2xl p-4 mb-5 border border-indigo-700/50 shadow-md relative">
              {/* X close button — simple icon only */}
              <button
                type="button"
                onClick={() => setShowLandlordBoard(false)}
                className="absolute top-3 right-3 p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                title="Close dashboard"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-col gap-3 pr-6">
                {/* Title */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-400/30 shrink-0">
                    🏠
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">Landlord Dashboard</h3>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {prefLanguage === "tagalog"
                        ? "Mga bagong listing ay 'Pending' muna hangga't hindi inaaprubahan ng Admin."
                        : "New listings stay 'Pending' until approved by an Admin."}
                    </p>
                  </div>
                </div>

                {/* Two view buttons — equal size, clean */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLandlordPendingOnly(false)}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 border ${!showLandlordPendingOnly
                      ? "bg-pink-600 text-white border-pink-400 shadow-sm"
                      : "bg-white/5 text-stone-300 border-white/10 hover:bg-white/10"
                      }`}
                  >
                    🌐 <span>{prefLanguage === "tagalog" ? "Public Feed" : "Public Feed"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLandlordPendingOnly(true)}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 border ${showLandlordPendingOnly
                      ? "bg-amber-500 text-stone-950 border-amber-300 shadow-sm"
                      : "bg-white/5 text-stone-300 border-white/10 hover:bg-white/10"
                      }`}
                  >
                    🏠 <span>{prefLanguage === "tagalog" ? "Aking Mga Listing" : "My Listings"}</span>
                    <span className="px-1.5 py-0.5 bg-black/20 rounded-full text-[10px] font-mono leading-none">
                      {propertiesList.filter(p => p.landlordUsername === userSession.username || p.landlordEmail === userSession.username).length}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Collapsed — just the two buttons in a compact bar */
            <div className="flex items-center gap-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-2 mb-5 shadow-xs">
              <button
                type="button"
                onClick={() => setShowLandlordPendingOnly(false)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${!showLandlordPendingOnly
                  ? "bg-pink-600 text-white border-pink-400 shadow-sm"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700"
                  }`}
              >
                🌐 {prefLanguage === "tagalog" ? "Public Feed" : "Public Feed"}
              </button>

              <button
                type="button"
                onClick={() => setShowLandlordPendingOnly(true)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${showLandlordPendingOnly
                  ? "bg-amber-500 text-stone-950 border-amber-300 shadow-sm"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-700"
                  }`}
              >
                🏠 {prefLanguage === "tagalog" ? "Aking Mga Listing" : "My Listings"}
                <span className="px-1.5 py-0.5 bg-stone-200 dark:bg-stone-700 rounded-full text-[10px] font-mono leading-none">
                  {propertiesList.filter(p => p.landlordUsername === userSession.username || p.landlordEmail === userSession.username).length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowLandlordBoard(true)}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all cursor-pointer border border-transparent hover:border-stone-200 dark:hover:border-stone-700"
                title="Show dashboard"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          )
        )}

        {/* Property Cards Grid */}
        {processedProperties.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-xs">
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full">
              <Home className="h-8 w-8 animate-none" />
            </div>

            {propertiesList.length === 0 ? (
              // Entire network is empty (first load / all deleted)
              <div className="max-w-md mx-auto space-y-4">
                <p className="font-display font-bold text-stone-900 text-lg">
                  {t("noResultsTitle")}
                </p>
                <p className="text-stone-500 text-xs font-light leading-relaxed">
                  {t("noResultsSub")}
                </p>
                {userSession.role === "landlord" ? (
                  <div className="pt-2 flex justify-center">
                    {isLandlordApproved ? (
                      <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus className="h-4 w-4" />
                        {t("postProperty")}
                      </button>
                    ) : (
                      <div className={`flex items-center gap-2 rounded-xl py-2 px-4 text-xs font-bold border ${currentUserAccountStatus === "rejected"
                        ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                        : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400"
                        }`}>
                        {currentUserAccountStatus === "rejected"
                          ? <><AlertTriangle className="h-4 w-4 shrink-0" /><span>Account Rejected — Contact Admin</span></>
                          : <><Loader2 className="h-4 w-4 shrink-0 animate-spin" /><span>Pending Admin Approval</span></>
                        }
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[11px] text-indigo-700 font-medium leading-relaxed">
                    💡 <strong>{prefLanguage === "tagalog" ? "Paalala sa Tenant:" : "Tenant Note:"}</strong> {prefLanguage === "tagalog" ? "Maaaring sabihan ang inyong landlords sa Gumaca na mag-post ng kanilang tuluyan dito!" : "Please inform your landlords or homeowners in Gumaca to post their listings here so the tenant community can find them!"}
                  </div>
                )}
              </div>
            ) : (
              // Filters matched nothing
              <div className="max-w-md mx-auto space-y-4">
                <p className="font-display font-bold text-stone-900 text-base">
                  {t("noResultsTitle")}
                </p>
                <p className="text-stone-500 text-xs font-light leading-relaxed">
                  {t("noResultsSub")}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 font-bold py-2 px-4 rounded-xl text-xs transition-all cursor-pointer"
                >
                  {t("resetFilters")}
                </button>
              </div>
            )}
          </div>
        ) : isSearchLoading ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs text-stone-400 font-mono flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
                {prefLanguage === "tagalog" ? "Naghahanap..." : "Searching..."}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5 lg:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <PropertySkeleton key={i} />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs text-stone-400 font-mono">
                {t("showingResults")} {processedProperties.length} {processedProperties.length === 1 ? t("boardingHouse") : t("boardingHouses")}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5 lg:gap-6">
              {processedProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onSelect={() => {
                    setSelectedProperty(property);
                    setDetailModalProperty(property);
                  }}
                  onApprove={(p) => handleApproveProperty(p.id)}
                  onReject={(p) => {
                    showNotif({
                      type: "error",
                      title: "Reject Listing?",
                      message: `Listing: "${p.title}"`,
                      inputLabel: "Reason for rejection",
                      inputPlaceholder: "e.g. Incomplete information, invalid photos...",
                      inputRequired: true,
                      confirmLabel: "Reject",
                      cancelLabel: "Cancel",
                      onConfirm: (reason) => handleRejectProperty(p.id, reason),
                    });
                  }}
                  onViewLandlordProfile={(prop) => setLandlordProfileProperty(prop)}
                  onViewOnMap={handleViewOnMap}
                  currentUserRole={userSession?.role as any}
                  language={prefLanguage}
                />
              ))}
            </div>
          </div>
        )}

      </main>

      {/* About CasaFinder Modal */}
      <AboutModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        prefLanguage={prefLanguage}
        userRole={userSession?.role as any}
      />

      <PrivacyPolicyModal
        isOpen={showPrivacyPolicy}
        onClose={() => setShowPrivacyPolicy(false)}
      />

      <DevelopersModal
        isOpen={showDevelopersModal}
        onClose={() => setShowDevelopersModal(false)}
      />

      {/* Welcome / Onboarding Setup Multi-Slide Modal after Login or Signup */}
      <AnimatePresence>
        {showOnboardingModal && userSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-md overflow-y-auto">
            {/* Backdrop (non-clickable so setup cannot be bypassed) */}
            <div className="absolute inset-0" />

            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 40 }}
              transition={{ type: "spring", damping: 20, stiffness: 260 }}
              className="relative w-full max-w-xl bg-white dark:bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border border-stone-200 dark:border-stone-800 z-10 my-auto flex flex-col text-stone-800 dark:text-stone-100"
            >
              {/* Modal Top Hero Header Banner */}
              <div className="bg-gradient-to-r from-stone-900 via-pink-950/95 to-indigo-950 p-6 sm:p-7 text-white relative overflow-hidden shrink-0 border-b border-white/10">
                {/* Glowing Ambient Background Orbs */}
                <motion.div
                  className="absolute -top-16 -left-16 w-40 h-40 bg-pink-500/30 rounded-full blur-3xl pointer-events-none"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  className="absolute -bottom-16 -right-16 w-40 h-40 bg-indigo-500/30 rounded-full blur-3xl pointer-events-none"
                  animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                />

                {/* Floating sparkles */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white/60 rounded-full pointer-events-none"
                    style={{ left: `${15 + i * 14}%`, top: `${20 + (i % 3) * 25}%` }}
                    animate={{ y: [-4, 4, -4], opacity: [0.3, 0.8, 0.3] }}
                    transition={{ duration: 2 + i * 0.3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
                  />
                ))}

                {/* Top Row: Step Badge + Skip */}
                <div className="flex items-center justify-between relative z-10 mb-4">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold tracking-wide text-pink-200 border border-white/15"
                  >
                    <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
                    <span>
                      {prefLanguage === "tagalog"
                        ? `CasaFinder Guide • Hakbang ${onboardingSlide + 1} sa ${userSession.role === "student" ? 5 : 4}`
                        : `CasaFinder Guide • Step ${onboardingSlide + 1} of ${userSession.role === "student" ? 5 : 4}`
                      }
                    </span>
                  </motion.div>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem(`casafinder_onboarded_${userSession.username}`, "true");
                      setShowOnboardingModal(false);
                    }}
                    className="ml-auto text-[11px] font-semibold text-white/60 hover:text-white/90 transition-colors cursor-pointer px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10"
                  >
                    {prefLanguage === "tagalog" ? "Laktawan ➜" : "Skip ➜"}
                  </button>
                </div>

                {/* Hero Icon & Title Header */}
                <div className="flex items-center gap-4 relative z-10">
                  <motion.div
                    className="relative shrink-0"
                    initial={{ scale: 0, rotate: -15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 14, stiffness: 200, delay: 0.1 }}
                  >
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-indigo-600 p-0.5 shadow-xl shadow-pink-500/20">
                      <div className="w-full h-full rounded-[14px] bg-stone-900/90 backdrop-blur-md flex items-center justify-center text-3xl">
                        {userSession.role === "student" ? "🎓" : "🏠"}
                      </div>
                    </div>
                    <motion.span
                      className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full text-[10px] shadow-xs border-2 border-stone-900"
                      animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                    >
                      ✨
                    </motion.span>
                  </motion.div>

                  <motion.div
                    className="min-w-0 flex-1"
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h3 className="font-display font-black text-lg sm:text-xl md:text-2xl tracking-tight text-white drop-shadow-sm leading-snug">
                      {onboardingSlide === 0 && (
                        prefLanguage === "tagalog"
                          ? (userSession.role === "student" ? "Maligayang Pagdating, Tenant!" : "Maligayang Pagdating, Landlord!")
                          : (userSession.role === "student" ? "Welcome, Tenant!" : "Welcome, Landlord!")
                      )}
                      {onboardingSlide === 1 && (prefLanguage === "tagalog" ? "Tampok na Kasangkapan" : "Platform Features & Tools")}
                      {onboardingSlide === 2 && (prefLanguage === "tagalog" ? "Setup ng Profile at Contact" : "Profile & Contact Setup")}
                      {onboardingSlide === 3 && (prefLanguage === "tagalog" ? "Handa Na Mag-Explore!" : "Ready to Explore!")}
                    </h3>
                    <p className="text-xs text-stone-300 font-medium mt-0.5 truncate">
                      {userSession.name} (@{userSession.username}) • Gumaca Housing Directory
                    </p>
                  </motion.div>
                </div>

                {/* Animated Step Progress Bar */}
                <div className="mt-5 relative z-10">
                  <div className="flex justify-between text-[10px] font-bold text-stone-300 mb-1.5 uppercase tracking-wider">
                    <span>{prefLanguage === "tagalog" ? "Progreso" : "Progress"}</span>
                    <span>{Math.round((onboardingSlide + 1) / (userSession.role === "student" ? 5 : 4) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/10">
                    <motion.div
                      className="h-full bg-gradient-to-r from-pink-500 via-rose-400 to-indigo-500 rounded-full relative overflow-hidden"
                      initial={{ width: "0%" }}
                      animate={{ width: `${Math.round((onboardingSlide + 1) / (userSession.role === "student" ? 5 : 4) * 100)}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                      {/* shimmer */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                        animate={{ x: ["-100%", "200%"] }}
                        transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
                      />
                    </motion.div>
                  </div>
                  {/* Step dots */}
                  <div className="flex gap-1.5 mt-2 justify-center">
                    {(userSession.role === "student" ? [0,1,2,3,4] : [0,1,2,3]).map(i => (
                      <motion.div
                        key={i}
                        className={`h-1.5 rounded-full transition-all duration-300 ${i === onboardingSlide ? "w-6 bg-pink-400" : i < onboardingSlide ? "w-3 bg-indigo-400" : "w-3 bg-white/20"}`}
                        animate={i === onboardingSlide ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1 }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Body Content */}
              <div className="p-5 sm:p-6 bg-stone-50/60 dark:bg-stone-900/60 flex-1 overflow-y-auto max-h-[62vh]">
                <AnimatePresence mode="wait">
                  {/* SLIDE 0: Hero Welcome Card */}
                  {onboardingSlide === 0 && (
                    <motion.div
                      key="slide0"
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-4"
                    >
                      {/* Greeting Card with Modern Glass Gradient */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-pink-50 via-purple-50/60 to-indigo-50 dark:from-stone-800 dark:via-pink-950/30 dark:to-stone-800 border border-pink-200/80 dark:border-stone-700 space-y-3 relative overflow-hidden shadow-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 bg-pink-600 text-white rounded-xl text-xs font-bold shadow-xs">🏠</span>
                          <div>
                            <h4 className="font-bold text-stone-900 dark:text-stone-100 text-xs sm:text-sm">
                              {prefLanguage === "tagalog" ? "CasaFinder Housing Portal Gumaca" : "CasaFinder Gumaca Housing Directory"}
                            </h4>
                            <p className="text-[10px] text-pink-600 dark:text-pink-400 font-semibold">
                              {userSession.role === "student" ? "🎓 Registered Tenant Account" : "🏠 Verified Landlord Account"}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-normal">
                          {userSession.role === "student"
                            ? (prefLanguage === "tagalog"
                              ? "Subaybayan at maghanap ng pinakabagong boarding house, apartment, at dorm sa bayan ng Gumaca. May kasama itong live interactive barangay map, school distance finder, at roommate budget splitter."
                              : "Discover and connect with verified boarding houses, apartments, and dormitories in Gumaca, Quezon. Built-in with an interactive map, school distance finder, and roommate split tool.")
                            : (prefLanguage === "tagalog"
                              ? "I-post at pamahalaan ang inyong mga papaupahang silid para sa mga estudyante ng SLSU Gumaca, EQC, at mga manggagawa sa bayan. Libreng mag-upload ng mga larawan at permits."
                              : "List and manage your rental spaces for SLSU students, workers, and local tenants in Gumaca. Easily upload photos, terms, and Mayor's Permit verification.")
                          }
                        </p>
                      </motion.div>

                      {/* 3 Quick Feature Highlight Badges */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        {[
                          { icon: "🏢", title: prefLanguage === "tagalog" ? "100% Rehistrado" : "Verified Listings", desc: prefLanguage === "tagalog" ? "Lahat ng uri ng tuluyan sa bayan" : "Comprehensive housing catalogue" },
                          { icon: "🗺️", title: prefLanguage === "tagalog" ? "Barangay Map" : "Interactive Map", desc: prefLanguage === "tagalog" ? "Plotted sa Tabing Dagat & Mabini" : "Pinpoint locations near campuses" },
                          { icon: "🎓", title: prefLanguage === "tagalog" ? "Distansya sa Paaralan" : "School Distance", desc: prefLanguage === "tagalog" ? "Distansya sa SLSU, EQC, at iba pa" : "Distance to SLSU, EQC & more" },
                        ].map((item, i) => (
                          <motion.div
                            key={item.title}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className="p-3 rounded-xl bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 space-y-1 shadow-2xs"
                          >
                            <span className="text-base block">{item.icon}</span>
                            <p className="font-bold text-stone-900 dark:text-stone-100 text-[11px]">{item.title}</p>
                            <p className="text-[10px] text-stone-500 dark:text-stone-400 font-light">{item.desc}</p>
                          </motion.div>
                        ))}
                      </div>

                      {/* Action Navigation */}
                      <div className="pt-2 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setOnboardingSlide(1)}
                          className="w-full py-3 bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 hover:from-pink-600 hover:to-indigo-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-lg shadow-pink-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>{prefLanguage === "tagalog" ? "Magsimula / Tingnan ang Tampok ➡️" : "Start / Explore Features ➡️"}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 1: Interactive Features Overview */}
                  {onboardingSlide === 1 && (
                    <motion.div
                      key="slide1"
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-2 sm:space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-1.5 sm:pb-2">
                        <h4 className="font-bold text-stone-900 dark:text-stone-100 text-[11px] sm:text-sm uppercase tracking-wider flex items-center gap-1.5">
                          <span className="p-1 bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 rounded-md">💡</span>
                          {prefLanguage === "tagalog" ? "Ano ang Magagawa Mo sa CasaFinder?" : "What You Can Do on CasaFinder"}
                        </h4>
                        <span className="text-[9px] sm:text-[10px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/60 px-1.5 py-0.5 rounded-full border border-pink-200/50 dark:border-pink-800">
                          {userSession.role === "student" ? "Tenant Mode" : "Landlord Mode"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
                        {userSession.role === "student" ? (
                          <>
                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-pink-300 dark:hover:border-pink-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-pink-50 dark:bg-pink-950/80 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                🔍
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Filter sa Badyet" : "Filter by Budget"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Boarding house & apartment." : "Search by room type & price."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                🎓
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Distansya sa Paaralan" : "School Distance"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Layuan sa SLSU, EQC, at iba pa." : "Distance to SLSU, EQC & more."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-purple-300 dark:hover:border-purple-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                💰
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Rent Splitter" : "Rent Splitter"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Hatian sa kuryente at upa." : "Split rent & utilities."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                💬
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Direct Contact" : "Direct Call & FB"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Mabilisang tawag sa landlord." : "Contact verified landlords."}
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                📢
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Post Listing" : "Post Vacant Rooms"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Mag-upload ng larawan." : "Upload real room photos."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                🛡️
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Permit Badge" : "Mayor's Permit"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Verified landlord badge." : "Earn verified badge."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-amber-300 dark:hover:border-amber-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                📱
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Inquiries" : "Tenant Leads"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "Tanggapin ang tawag." : "Direct calls from tenants."}
                              </p>
                            </div>

                            <div className="p-2 sm:p-3.5 bg-white dark:bg-stone-800/90 border border-stone-200 dark:border-stone-700/80 rounded-xl sm:rounded-2xl space-y-1 shadow-2xs hover:border-pink-300 dark:hover:border-pink-700 transition-colors">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-pink-50 dark:bg-pink-950/80 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-xs sm:text-sm">
                                🗺️
                              </div>
                              <h5 className="font-bold text-stone-900 dark:text-stone-100 text-[10px] sm:text-xs leading-tight">{prefLanguage === "tagalog" ? "Town Map" : "Pinpoint Location"}</h5>
                              <p className="text-[9px] sm:text-[11px] text-stone-500 dark:text-stone-400 leading-tight font-light">
                                {prefLanguage === "tagalog" ? "I-plot sa Gumaca map." : "Plot location on map."}
                              </p>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="pt-1 sm:pt-2 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setOnboardingSlide(0)}
                          className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition-colors cursor-pointer"
                        >
                          {prefLanguage === "tagalog" ? "⬅️ Bumalik" : "⬅️ Back"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setOnboardingSlide(2)}
                          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-pink-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ml-auto"
                        >
                          <span>{prefLanguage === "tagalog" ? "I-set up ang Profile ➡️" : "Set Up Profile ➡️"}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 2: Tenant Basic Profile / Landlord Profile Setup */}
                  {onboardingSlide === 2 && (
                    <motion.div
                      key="slide2"
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-2 sm:space-y-3.5"
                    >
                      <div className="border-b border-stone-200 dark:border-stone-800 pb-1 sm:pb-2">
                        <h4 className="font-bold text-stone-900 dark:text-stone-100 text-[11px] sm:text-sm uppercase tracking-wider flex items-center gap-1.5">
                          <span className="p-1 bg-pink-100 dark:bg-pink-950 text-pink-600 dark:text-pink-400 rounded-md">👤</span>
                          {userSession.role === "student"
                            ? (prefLanguage === "tagalog" ? "Personal na Impormasyon" : "Personal Information")
                            : (prefLanguage === "tagalog" ? "Setup ng Profile at Impormasyon" : "Profile & Contact Setup")}
                        </h4>
                      </div>

                      {/* Profile Photo */}
                      <div className="p-2.5 sm:p-4 bg-gradient-to-r from-stone-50 via-pink-50/60 to-stone-50 dark:from-stone-800 dark:via-pink-950/20 dark:to-stone-800 text-stone-800 dark:text-stone-100 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4 shadow-xs border border-stone-200/80 dark:border-stone-700 relative overflow-hidden">
                        <div className="relative group shrink-0 z-10">
                          <label className="cursor-pointer block relative">
                            <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-full p-0.5 bg-gradient-to-tr from-pink-500 via-rose-400 to-amber-300 shadow-md shadow-pink-500/20 group-hover:scale-105 transition-all">
                              <div className="w-full h-full rounded-full bg-white dark:bg-stone-900 overflow-hidden flex items-center justify-center border border-white dark:border-stone-800 relative">
                                {onboardingAvatar && (onboardingAvatar.startsWith("data:image/") || onboardingAvatar.startsWith("http")) ? (
                                  <img src={onboardingAvatar} alt="Profile Preview" className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" referrerPolicy="no-referrer" />
                                ) : (
                                  <span className="text-lg sm:text-2xl">{onboardingAvatar || (userSession.role === "student" ? "🎓" : "🏠")}</span>
                                )}
                              </div>
                            </div>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                              const file = e.target.files?.[0]; if (!file) return;
                              if (file.size > 5 * 1024 * 1024) { showNotif({ type: "error", title: "Image Too Large", message: "Image too large. Max 5MB." }); return; }
                              const reader = new FileReader();
                              reader.onload = (evt) => { if (evt.target?.result) setOnboardingAvatar(evt.target.result as string); };
                              reader.readAsDataURL(file);
                            }} />
                          </label>
                        </div>
                        <div className="flex-1 space-y-1 z-10">
                          <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 flex items-center gap-1">
                            <Camera className="h-3 w-3" /> {prefLanguage === "tagalog" ? "Profile Picture" : "Profile Picture"}
                          </label>
                          <label className="px-2.5 py-1 sm:px-3 sm:py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-[10px] sm:text-xs font-bold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1 active:scale-95">
                            <Upload className="h-3 w-3" /> <span>Upload Photo</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                              const file = e.target.files?.[0]; if (!file) return;
                              if (file.size > 5 * 1024 * 1024) { showNotif({ type: "error", title: "Image Too Large", message: "Image too large. Max 5MB." }); return; }
                              const reader = new FileReader();
                              reader.onload = (evt) => { if (evt.target?.result) setOnboardingAvatar(evt.target.result as string); };
                              reader.readAsDataURL(file);
                            }} />
                          </label>
                          {onboardingAvatar && (onboardingAvatar.startsWith("data:image/") || onboardingAvatar.startsWith("http")) && (
                            <button type="button" onClick={() => setOnboardingAvatar(userSession.role === "student" ? "🎓" : "🏠")}
                              className="ml-2 px-2 py-1 text-[10px] text-stone-600 hover:text-red-600 hover:bg-red-50 rounded-lg font-bold border border-stone-200 transition-colors">
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      {userSession.role === "student" ? (
                        /* ── TENANT fields ── */
                        <div className="grid grid-cols-2 gap-2">
                          {/* Full Name */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><User className="h-2.5 w-2.5 text-pink-500" /> Full Name</label>
                            <input type="text" placeholder="Maria Santos" value={onboardingName} onChange={e => setOnboardingName(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                          {/* Age */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">🎂 Age</label>
                            <input type="number" min="15" max="60" placeholder="e.g. 20" value={onboardingAge} onChange={e => setOnboardingAge(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                          {/* Gender */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">⚧ Gender</label>
                            <select value={onboardingGender} onChange={e => setOnboardingGender(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                              <option value="">Select...</option>
                              <option value="Female">Female</option>
                              <option value="Male">Male</option>
                              <option value="Prefer not to say">Prefer not to say</option>
                            </select>
                          </div>
                          {/* Mobile */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><Phone className="h-2.5 w-2.5 text-pink-500" /> Mobile</label>
                            <input type="tel" placeholder="09171234567" value={onboardingMobile} onChange={e => setOnboardingMobile(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                          </div>
                          {/* Occupation / Student Status */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><GraduationCap className="h-2.5 w-2.5 text-pink-500" /> Occupation</label>
                            <select value={onboardingOccupation} onChange={e => setOnboardingOccupation(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                              <option value="">Select...</option>
                              <option value="College Student">College Student</option>
                              <option value="Senior High Student">Senior High Student</option>
                              <option value="Working Student">Working Student</option>
                              <option value="Employee">Employee</option>
                              <option value="Self-employed">Self-employed</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          {/* School */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><GraduationCap className="h-2.5 w-2.5 text-pink-500" /> School / Work</label>
                            <input type="text" placeholder="SLSU Gumaca" value={onboardingSchool} onChange={e => setOnboardingSchool(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                          {/* Current Address */}
                          <div className="col-span-2 space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><MapPin className="h-2.5 w-2.5 text-pink-500" /> Current Address / City</label>
                            <input type="text" placeholder="Brgy. Mabini, Gumaca, Quezon" value={onboardingAddress} onChange={e => setOnboardingAddress(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                        </div>
                      ) : (
                        /* ── LANDLORD fields ── */
                        <div className="grid grid-cols-2 gap-2">
                          {/* Full Name */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1"><User className="h-2.5 w-2.5 text-pink-500" /> Full Name</label>
                            <input type="text" placeholder="Aling Nena Santos" value={onboardingName} onChange={e => setOnboardingName(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                          {/* Gender */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">⚧ Gender</label>
                            <select value={onboardingLandlordGender} onChange={e => setOnboardingLandlordGender(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                              <option value="">Select...</option>
                              <option value="Female">Female</option>
                              <option value="Male">Male</option>
                              <option value="Prefer not to say">Prefer not to say</option>
                            </select>
                          </div>
                          {/* Mobile */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1"><Phone className="h-2.5 w-2.5 text-pink-500" /> Mobile</label>
                            <input type="tel" placeholder="09171234567" value={onboardingMobile} onChange={e => setOnboardingMobile(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                          </div>
                          {/* Facebook */}
                          {/* Facebook Name + Link */}
                          <div className="col-span-2 space-y-2">
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">📘 Facebook Name <span className="text-stone-400 font-normal normal-case">(para sa display)</span></label>
                              <input type="text" placeholder="e.g. Lorena Dacup" value={onboardingLandlordFacebook} onChange={e => setOnboardingLandlordFacebook(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                            </div>
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">🔗 Facebook Link <span className="text-stone-400 font-normal normal-case">(optional — para sa clickable button)</span></label>
                              <input type="text" placeholder="e.g. facebook.com/lorena.dacup" value={onboardingLandlordFacebookLink} onChange={e => setOnboardingLandlordFacebookLink(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                              {/* Collapsible tip */}
                              <details className="mt-1">
                                <summary className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold cursor-pointer select-none">Paano makuha ang iyong FB link? 👆</summary>
                                <div className="mt-1.5 p-2.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-[10px] text-stone-600 dark:text-stone-300 space-y-1 leading-relaxed">
                                  <p>1. 📱 Buksan ang <strong>Facebook app</strong></p>
                                  <p>2. 👤 I-tap ang iyong <strong>profile picture</strong></p>
                                  <p>3. ··· I-tap ang <strong>"···"</strong> (three dots)</p>
                                  <p>4. 🔗 I-tap ang <strong>"Copy Link"</strong></p>
                                  <p>5. 📋 I-paste dito</p>
                                </div>
                              </details>
                            </div>
                          </div>

                          {/* Divider — Business Info */}
                          <div className="col-span-2 pt-1 border-t border-stone-100 dark:border-stone-800">
                            <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                              🏢 Business / Property Information
                            </p>
                          </div>

                          {/* Business / Property Name */}
                          <div className="col-span-2 space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">🏠 Property / Business Name</label>
                            <input type="text" placeholder="e.g. Nena's Student Residences" value={onboardingBusinessName} onChange={e => setOnboardingBusinessName(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-medium" />
                          </div>
                          {/* Barangay */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1"><MapPin className="h-2.5 w-2.5 text-blue-500" /> Barangay</label>
                            <select value={onboardingLandlordBarangay} onChange={e => setOnboardingLandlordBarangay(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                              <option value="">Select barangay...</option>
                              <option>Brgy. Tabing Dagat</option>
                              <option>Brgy. Mabini</option>
                              <option>Brgy. Pipisik</option>
                              <option>Brgy. Villa Nava</option>
                              <option>Brgy. San Diego</option>
                              <option>Brgy. Rizal</option>
                              <option>Brgy. Bagong Buhay</option>
                              <option>Brgy. Peñafrancia</option>
                              <option>Brgy. Maunlad</option>
                              <option>Brgy. Buensuceso</option>
                              <option>Brgy. Rosario</option>
                              <option>Brgy. Progreso Purok 1</option>
                            </select>
                          </div>
                          {/* Years in Operation */}
                          <div className="space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">📅 Operating Since</label>
                            <input type="number" min="2000" max="2026" placeholder="e.g. 2018" value={onboardingYearsOperation} onChange={e => setOnboardingYearsOperation(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                          </div>
                          {/* Mayor's Permit No */}
                          <div className="col-span-2 space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1">🛡️ Mayor's Permit No. <span className="text-stone-400 font-normal normal-case">(optional)</span></label>
                            <input type="text" placeholder="e.g. BP-GMC-2026-0881" value={onboardingLandlordPermitNo} onChange={e => setOnboardingLandlordPermitNo(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-blue-500 rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                          </div>
                          {/* Short Bio */}
                          <div className="col-span-2 space-y-0.5">
                            <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1"><FileText className="h-2.5 w-2.5 text-pink-500" /> Short Bio</label>
                            <textarea rows={2} placeholder="e.g. Clean and affordable rooms for SLSU students since 2018..." value={onboardingBio} onChange={e => setOnboardingBio(e.target.value)}
                              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-pink-500 rounded-lg sm:rounded-xl px-2 py-1 sm:p-2.5 text-[11px] sm:text-xs text-stone-800 dark:text-stone-100 focus:outline-none font-medium resize-none" />
                          </div>
                        </div>
                      )}

                      <div className="pt-1 sm:pt-2 flex items-center justify-between gap-2">
                        <button type="button" onClick={() => setOnboardingSlide(1)}
                          className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition-colors cursor-pointer">
                          {prefLanguage === "tagalog" ? "⬅️ Bumalik" : "⬅️ Back"}
                        </button>
                        <button type="button" onClick={() => setOnboardingSlide(3)}
                          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-pink-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ml-auto">
                          {userSession.role === "student"
                            ? <span>{prefLanguage === "tagalog" ? "Susunod: Preferences ➡️" : "Next: Preferences ➡️"}</span>
                            : <span>{prefLanguage === "tagalog" ? "Susunod ➡️" : "Next ➡️"}</span>}
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* SLIDE 3: Tenant Rental Preferences / Landlord Ready */}
                  {onboardingSlide === 3 && (
                    <motion.div
                      key="slide3"
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-2.5 sm:space-y-4"
                    >
                      {userSession.role === "student" ? (
                        /* ── TENANT Rental Preferences + Lifestyle ── */
                        <>
                          <div className="border-b border-stone-200 dark:border-stone-800 pb-1 sm:pb-2">
                            <h4 className="font-bold text-stone-900 dark:text-stone-100 text-[11px] sm:text-sm uppercase tracking-wider flex items-center gap-1.5">
                              <span className="p-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-md">🏠</span>
                              {prefLanguage === "tagalog" ? "Rental Preferences" : "Rental Preferences"}
                            </h4>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {/* Preferred Location */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1"><MapPin className="h-2.5 w-2.5 text-indigo-500" /> Preferred Location</label>
                              <select value={onboardingPrefLocation} onChange={e => setOnboardingPrefLocation(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                                <option value="">Any barangay</option>
                                <option value="Near SLSU">Near SLSU</option>
                                <option value="Near EQC">Near EQC</option>
                                <option value="Near PIAT">Near PIAT</option>
                                <option value="Near GNHS">Near GNHS</option>
                                <option value="Near Holy Child">Near Holy Child</option>
                                <option value="Brgy. Tabing Dagat">Brgy. Tabing Dagat</option>
                                <option value="Brgy. Mabini">Brgy. Mabini</option>
                                <option value="Brgy. Pipisik">Brgy. Pipisik</option>
                                <option value="Anywhere in Gumaca">Anywhere in Gumaca</option>
                              </select>
                            </div>
                            {/* Preferred Property Type */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">🏢 Property Type</label>
                              <select value={onboardingPrefType} onChange={e => setOnboardingPrefType(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                                <option value="">Any type</option>
                                <option value="Boarding House">Boarding House</option>
                                <option value="Apartment">Apartment</option>
                                <option value="Dormitory">Dormitory</option>
                                <option value="Bedspace">Bedspace</option>
                              </select>
                            </div>
                            {/* Budget Min */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">💰 Budget Min (₱)</label>
                              <input type="number" min="0" placeholder="e.g. 2000" value={onboardingBudgetMin} onChange={e => setOnboardingBudgetMin(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                            </div>
                            {/* Budget Max */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">💰 Budget Max (₱)</label>
                              <input type="number" min="0" placeholder="e.g. 5000" value={onboardingBudgetMax} onChange={e => setOnboardingBudgetMax(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none font-mono" />
                            </div>
                            {/* Occupants */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">👥 No. of Occupants</label>
                              <select value={onboardingOccupants} onChange={e => setOnboardingOccupants(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                                <option value="1">1 (Solo)</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4+">4+</option>
                              </select>
                            </div>
                            {/* Move-in Date */}
                            <div className="space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">📅 Move-in Date</label>
                              <input type="month" value={onboardingMoveIn} onChange={e => setOnboardingMoveIn(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none" />
                            </div>
                            {/* Stay Duration */}
                            <div className="col-span-2 space-y-0.5">
                              <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">⏳ Length of Stay</label>
                              <select value={onboardingStayDuration} onChange={e => setOnboardingStayDuration(e.target.value)}
                                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 focus:border-indigo-500 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-sm text-stone-800 dark:text-stone-100 focus:outline-none">
                                <option value="">Not sure yet</option>
                                <option value="1-3 months">1–3 months</option>
                                <option value="3-6 months">3–6 months</option>
                                <option value="6 months - 1 year">6 months – 1 year</option>
                                <option value="1 year or more">1 year or more</option>
                              </select>
                            </div>
                          </div>

                          {/* Lifestyle */}
                          <div className="border-t border-stone-100 dark:border-stone-800 pt-2 space-y-2">
                            <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">🌿 Lifestyle</p>
                            <div className="grid grid-cols-2 gap-2">
                              {/* Pets */}
                              <div className="space-y-1">
                                <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">🐾 Pets</label>
                                <div className="flex gap-2">
                                  {(["yes", "no"] as const).map(v => (
                                    <button key={v} type="button" onClick={() => setOnboardingPets(v)}
                                      className={`flex-1 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold border transition-all cursor-pointer ${onboardingPets === v ? "bg-indigo-500 border-indigo-400 text-white" : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-indigo-300"}`}>
                                      {v === "yes" ? "Yes 🐾" : "No"}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              {/* Smoking */}
                              <div className="space-y-1">
                                <label className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-500">🚬 Smoking</label>
                                <div className="flex gap-2">
                                  {(["yes", "no"] as const).map(v => (
                                    <button key={v} type="button" onClick={() => setOnboardingSmoking(v)}
                                      className={`flex-1 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold border transition-all cursor-pointer ${onboardingSmoking === v ? "bg-indigo-500 border-indigo-400 text-white" : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-indigo-300"}`}>
                                      {v === "yes" ? "Yes 🚬" : "No"}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="pt-1 flex items-center justify-between gap-2">
                            <button type="button" onClick={() => setOnboardingSlide(2)}
                              className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition-colors cursor-pointer">
                              ⬅️ Back
                            </button>
                            <button type="button" onClick={() => setOnboardingSlide(4)}
                              className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 text-white rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ml-auto">
                              Next: Finish ➡️
                            </button>
                          </div>
                        </>
                      ) : (
                        /* ── LANDLORD: Ready slide ── */
                        <>
                          <div className="space-y-3">
                            <div className="text-center space-y-1.5 bg-gradient-to-br from-blue-50 via-indigo-50/60 to-pink-50 dark:from-stone-800 dark:via-indigo-950/20 dark:to-stone-800 border border-blue-200/80 dark:border-stone-700 p-4 sm:p-5 rounded-2xl shadow-xs">
                              <motion.div className="text-3xl sm:text-4xl" animate={{ rotate: [0,10,-10,10,0], scale:[1,1.2,1] }} transition={{ duration: 0.8, delay: 0.2 }}>🎉</motion.div>
                              <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-xs sm:text-base">
                                Profile setup complete!
                              </h4>
                              <p className="text-[10px] sm:text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto">
                                Your listing will be reviewed by admin before going live.
                              </p>
                              <div className="mt-2 p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-[10px] sm:text-xs text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-2">
                                ⏳ Account pending admin approval — you can browse but cannot post listings yet.
                              </div>
                            </div>

                            {/* Profile preview */}
                            <div className="p-3 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-xs space-y-2">
                              <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-400">Your Public Profile Preview</p>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center shrink-0 ring-2 ring-blue-200">
                                  {onboardingAvatar && (onboardingAvatar.startsWith("data:image/") || onboardingAvatar.startsWith("http"))
                                    ? <img src={onboardingAvatar} className="w-full h-full object-cover" />
                                    : <span className="text-xl">{onboardingAvatar || "🏠"}</span>}
                                </div>
                                <div>
                                  <p className="font-bold text-stone-800 dark:text-stone-100 text-xs sm:text-sm">{onboardingName || "Your Name"}</p>
                                  <p className="text-[10px] text-stone-400">{onboardingLandlordGender ? `${onboardingLandlordGender} · ` : ""}Landlord</p>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                                {onboardingBusinessName && <span className="px-2 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-lg font-medium col-span-2">🏠 {onboardingBusinessName}</span>}
                                {onboardingLandlordBarangay && <span className="px-2 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg font-medium">📍 {onboardingLandlordBarangay}</span>}
                                {onboardingYearsOperation && <span className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-lg font-medium">📅 Since {onboardingYearsOperation}</span>}
                                {onboardingMobile && <span className="px-2 py-1 bg-stone-50 dark:bg-stone-700 text-stone-600 dark:text-stone-300 rounded-lg font-medium font-mono">📞 {onboardingMobile}</span>}
                                {onboardingLandlordPermitNo && <span className="px-2 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded-lg font-medium">🛡️ {onboardingLandlordPermitNo}</span>}
                              </div>
                            </div>
                          </div>

                          <form onSubmit={handleSaveOnboarding} className="pt-1 sm:pt-2 flex items-center justify-between gap-2">
                            <button type="button" onClick={() => setOnboardingSlide(2)}
                              className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition-colors cursor-pointer">
                              ⬅️ Back
                            </button>
                            <button type="submit"
                              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 hover:opacity-90 text-white rounded-xl text-xs font-extrabold shadow-lg active:scale-95 transition-all flex items-center gap-2 cursor-pointer ml-auto">
                              🚀 {prefLanguage === "tagalog" ? "Simulan na!" : "Let's Go!"}
                            </button>
                          </form>
                        </>
                      )}
                    </motion.div>
                  )}

                  {/* SLIDE 4: Tenant — Ready / Finish */}
                  {onboardingSlide === 4 && userSession.role === "student" && (
                    <motion.div
                      key="slide4"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="space-y-2.5 sm:space-y-4"
                    >
                      <div className="text-center space-y-2 bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-stone-800 dark:via-pink-950/30 dark:to-stone-800 border border-pink-200/80 dark:border-stone-700 p-4 sm:p-6 rounded-2xl shadow-xs">
                        <motion.div
                          className="text-4xl sm:text-5xl"
                          animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                        >🎉</motion.div>
                        <h4 className="font-black text-stone-900 dark:text-stone-100 text-sm sm:text-lg">
                          {prefLanguage === "tagalog" ? "Handa ka nang mag-explore!" : "You're all set!"}
                        </h4>
                        <p className="text-[10px] sm:text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto">
                          {prefLanguage === "tagalog"
                            ? "Mahahanap na namin ang pinaka-angkop na tirahan para sa iyo."
                            : "We'll use your preferences to help match you with the best listings in Gumaca."}
                        </p>
                      </div>

                      {/* Profile preview card */}
                      <div className="p-3 sm:p-4 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-xs space-y-2">
                        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-stone-400">Your Public Profile Preview</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-pink-100 flex items-center justify-center shrink-0 ring-2 ring-pink-200">
                            {onboardingAvatar && (onboardingAvatar.startsWith("data:image/") || onboardingAvatar.startsWith("http"))
                              ? <img src={onboardingAvatar} className="w-full h-full object-cover" />
                              : <span className="text-xl">{onboardingAvatar || "🎓"}</span>}
                          </div>
                          <div>
                            <p className="font-bold text-stone-800 dark:text-stone-100 text-xs sm:text-sm">{onboardingName || "Your Name"}</p>
                            <p className="text-[10px] text-stone-400">{onboardingAge ? `Age ${onboardingAge}` : ""}{onboardingGender ? ` · ${onboardingGender}` : ""}{onboardingOccupation ? ` · ${onboardingOccupation}` : ""}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          {onboardingPrefLocation && <span className="px-2 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-lg font-medium">📍 {onboardingPrefLocation}</span>}
                          {onboardingPrefType && <span className="px-2 py-1 bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 rounded-lg font-medium">🏠 {onboardingPrefType}</span>}
                          {(onboardingBudgetMin || onboardingBudgetMax) && <span className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-lg font-medium">💰 ₱{onboardingBudgetMin || "?"} – ₱{onboardingBudgetMax || "?"}</span>}
                          {onboardingStayDuration && <span className="px-2 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded-lg font-medium">⏳ {onboardingStayDuration}</span>}
                          {onboardingPets && <span className="px-2 py-1 bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-lg font-medium">🐾 Pets: {onboardingPets}</span>}
                          {onboardingSmoking && <span className="px-2 py-1 bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 rounded-lg font-medium">🚬 Smoking: {onboardingSmoking}</span>}
                        </div>
                      </div>

                      <form onSubmit={handleSaveOnboarding} className="pt-1 flex items-center justify-between gap-2">
                        <button type="button" onClick={() => setOnboardingSlide(3)}
                          className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition-colors cursor-pointer">
                          ⬅️ Back
                        </button>
                        <button type="submit"
                          className="px-5 py-2.5 bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 hover:opacity-90 text-white rounded-xl text-xs font-extrabold shadow-lg active:scale-95 transition-all flex items-center gap-2 cursor-pointer ml-auto">
                          🚀 {prefLanguage === "tagalog" ? "Simulan na!" : "Let's Go!"}
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pop-up detail modal */}
      <AnimatePresence>
        {detailModalProperty && (
          <PropertyModal
            property={detailModalProperty}
            onClose={() => setDetailModalProperty(null)}
            onDelete={userSession?.role === "landlord" && detailModalProperty?.landlordUsername === userSession?.username ? handleDeleteProperty : undefined}
            onEdit={userSession?.role === "landlord" && detailModalProperty?.landlordUsername === userSession?.username ? handleEditProperty : undefined}
            onUpdateSlots={userSession?.role === "landlord" && detailModalProperty?.landlordUsername === userSession?.username ? handleUpdateSlots : undefined}
            onViewLandlordProfile={(prop) => setLandlordProfileProperty(prop)}
            onViewOnMap={(prop, schoolId) => {
              setDetailModalProperty(null);
              handleViewOnMap(prop, schoolId);
            }}
            userSession={userSession}
            onAddReview={isGuest ? undefined : handleAddReview}
            onAddReply={isGuest ? undefined : handleAddReply}
            onViewTenantProfile={(username) => {
              const found = registeredUsers.find(u => u.username === username);
              if (found) setTenantProfileUser(found);
            }}
            language={prefLanguage}
          />
        )}
      </AnimatePresence>

      {/* Tenant Public Profile Modal (for landlords/admins viewing reviewer profiles) */}
      {tenantProfileUser && (
        <TenantProfileModal
          user={tenantProfileUser}
          onClose={() => setTenantProfileUser(null)}
        />
      )}

      {/* Admin: Landlord Profile Modal */}
      {adminViewLandlord && (
        <LandlordAdminProfileModal
          user={adminViewLandlord}
          onClose={() => setAdminViewLandlord(null)}
          onApprove={(username) => {
            handleApproveLandlordAccount(username);
            setAdminViewLandlord(prev => prev ? { ...prev, accountStatus: "approved" } : null);
          }}
          onReject={(username) => {
            handleRejectLandlordAccount(username);
            setAdminViewLandlord(prev => prev ? { ...prev, accountStatus: "rejected" } : null);
          }}
        />
      )}

      {/* Landlord Profile Modal */}
      <AnimatePresence>
        {landlordProfileProperty && (() => {
          const propUsername = landlordProfileProperty.landlordUsername;
          const propName = landlordProfileProperty.landlordName || "Aling Nena";

          // Look up matched registered user if available
          const matchedUser = registeredUsers.find(
            (u) => (propUsername && u.username.toLowerCase() === propUsername.toLowerCase()) ||
              (u.name.toLowerCase() === propName.toLowerCase())
          );

          const actualName = matchedUser?.name || landlordProfileProperty.landlordName || "";
          const actualUsername = matchedUser?.username || landlordProfileProperty.landlordUsername || "";
          const actualMobile = matchedUser?.mobile || landlordProfileProperty.landlordMobile || "";
          const actualEmail = matchedUser?.email || landlordProfileProperty.landlordEmail || "";
          const actualBio = matchedUser?.bio || landlordProfileProperty.landlordBio || "";
          const actualAvatar = matchedUser?.avatar ||
            (landlordProfileProperty.landlordAvatar && !landlordProfileProperty.landlordAvatar.includes("unsplash.com")
              ? landlordProfileProperty.landlordAvatar
              : "") || "";

          const userPermitNo = matchedUser?.permitNo;
          const propPermits = landlordProfileProperty.landlordPermits;

          const actualPermits = {
            businessPermit: propPermits?.businessPermit || (userPermitNo ? (userPermitNo.startsWith("BP-") ? userPermitNo : `BP-GMC-${userPermitNo}`) : ""),
            barangayClearance: propPermits?.barangayClearance || "",
            fireSafetyCert: propPermits?.fireSafetyCert || "",
            dtiRegistration: propPermits?.dtiRegistration || "",
            sanitaryPermit: propPermits?.sanitaryPermit || ""
          };

          let matchedProperties = propertiesList.filter((p) => {
            if (p.id === landlordProfileProperty.id) return true;

            const pUsername = (p.landlordUsername || "").toLowerCase();
            const u1 = (actualUsername || "").toLowerCase();
            const u2 = (propUsername || "").toLowerCase();
            if (pUsername && ((u1 && pUsername === u1) || (u2 && pUsername === u2))) return true;

            const pName = (p.landlordName || "").toLowerCase();
            const n1 = (actualName || "").toLowerCase();
            const n2 = (propName || "").toLowerCase();
            if (pName && ((n1 && pName === n1) || (n2 && pName === n2))) return true;

            const pEmail = (p.landlordEmail || "").toLowerCase();
            const e1 = (actualEmail || "").toLowerCase();
            const e2 = (landlordProfileProperty.landlordEmail || "").toLowerCase();
            if (pEmail && ((e1 && pEmail === e1) || (e2 && pEmail === e2))) return true;

            const pMobile = p.landlordMobile || "";
            const m1 = actualMobile || "";
            const m2 = landlordProfileProperty.landlordMobile || "";
            if (pMobile && ((m1 && pMobile === m1) || (m2 && pMobile === m2))) return true;

            return false;
          });
          if (!matchedProperties.some(p => p.id === landlordProfileProperty.id)) {
            matchedProperties = [landlordProfileProperty, ...matchedProperties];
          }

          return (
            <LandlordProfileModal
              landlordInfo={{
                username: actualUsername,
                name: actualName,
                mobile: actualMobile,
                email: actualEmail,
                facebook: (matchedUser as any)?.facebook || landlordProfileProperty.landlordFacebook || "",
                facebookLink: (matchedUser as any)?.facebookLink || "",
                avatar: actualAvatar,
                bio: actualBio,
                permits: actualPermits,
                address: matchedUser?.address || "",
                businessName: matchedUser?.businessName || matchedUser?.school || "",
                yearsOperation: matchedUser?.yearsOperation || "",
              }}
              landlordProperties={matchedProperties}
              onClose={() => setLandlordProfileProperty(null)}
              onSelectProperty={(prop) => {
                setSelectedProperty(prop);
                setDetailModalProperty(prop);
                setLandlordProfileProperty(null);
              }}
              onViewOnMap={handleViewOnMap}
              language={prefLanguage}
            />
          );
        })()}
      </AnimatePresence>

      {/* Homeowner / Landlord Upload Boarding House Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 lg:p-8 bg-stone-900/60 backdrop-blur-md overflow-y-auto">
            {/* Backdrop click closer */}
            <div className="absolute inset-0" onClick={() => { setShowAddModal(false); setEditingProperty(null); }} />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-5xl bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-stone-200 z-10 max-h-[75vh] lg:max-h-[88vh] my-auto"
            >
              {/* Modal Header */}
              <div className="bg-indigo-600 text-white p-3.5 sm:p-5 lg:p-6 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="text-lg sm:text-xl lg:text-2xl">{editingProperty ? "✏️" : "🏠"}</span>
                  <div>
                    <h3 className="font-display font-bold text-xs sm:text-base lg:text-xl">
                      {editingProperty 
                        ? (prefLanguage === "tagalog" ? "I-edit ang Listing" : "Edit Listing")
                        : t("modalPostTitle")}
                    </h3>
                    <p className="text-[9px] sm:text-[10px] lg:text-xs text-indigo-100 font-light mt-0.5">
                      {editingProperty
                        ? (prefLanguage === "tagalog" ? "Baguhin ang detalye ng iyong property" : "Update your property details")
                        : (prefLanguage === "tagalog" ? "I-anunsyo ang iyong bakanteng silid para sa mga estudyante sa Gumaca" : "Advertise your vacant room for Gumaca students")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingProperty(null); }}
                  className="p-1.5 lg:p-2 bg-indigo-700/50 hover:bg-indigo-700 hover:scale-105 rounded-full transition-all text-white cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4 lg:h-5 lg:w-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleAddPropertySubmit} className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8 space-y-3.5 sm:space-y-4 lg:space-y-6 animate-none">
                {/* Basic Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-2.5 sm:gap-4 lg:gap-6">
                  <div className="flex flex-col space-y-1 lg:space-y-1.5">
                    <label className="text-[10px] lg:text-xs font-bold uppercase tracking-wider text-stone-400">
                      {prefLanguage === "tagalog" ? "Pangalan ng Tuluyan *" : "Boarding House Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={prefLanguage === "tagalog" ? "hal. Mary's Boarding House" : "e.g. Mary's Cozy Boarding House"}
                      value={newTitle}
                      onChange={e => setNewTitle(e.target.value)}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 sm:py-2 lg:py-2.5 lg:px-3.5 text-xs lg:text-sm text-stone-800 focus:outline-hidden focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div className="flex flex-col space-y-1 lg:space-y-1.5">
                    <label className="text-[10px] lg:text-xs font-bold uppercase tracking-wider text-stone-400">
                      {prefLanguage === "tagalog" ? "Buwanang Upa (PHP) *" : "Monthly Rent (PHP) *"}
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 2500"
                      value={newPrice}
                      onChange={e => setNewPrice(e.target.value === "" ? "" : Number(e.target.value))}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 sm:py-2 lg:py-2.5 lg:px-3.5 text-xs lg:text-sm text-stone-800 focus:outline-hidden focus:border-indigo-500 focus:bg-white font-mono"
                    />
                  </div>
                </div>

                {/* Type & Specs Section */}
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                      {t("filterType")}
                    </label>
                    <select
                      value={newType}
                      onChange={e => setNewType(e.target.value as "Boarding House" | "Apartment" | "Others")}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 sm:py-2 text-xs text-stone-800 focus:outline-hidden focus:border-indigo-500 focus:bg-white cursor-pointer truncate"
                    >
                      <option value="Boarding House">{t("typeBoardingHouse")}</option>
                      <option value="Apartment">{t("typeApartment")}</option>
                      <option value="Others">{t("typeOthers")}</option>
                    </select>
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                      {prefLanguage === "tagalog" ? "Kama" : "Beds"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newBeds}
                      onChange={e => {
                        const val = e.target.value;
                        if (val === "" || val === "0") setNewBeds("" as any);
                        else setNewBeds(Math.max(1, Number(val)));
                      }}
                      onBlur={e => {
                        if (!e.target.value || Number(e.target.value) < 1) setNewBeds(1);
                      }}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 sm:py-2 text-xs text-stone-800 focus:outline-hidden focus:border-indigo-500 focus:bg-white font-mono"
                    />
                  </div>

                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                      {prefLanguage === "tagalog" ? "Banyo" : "Baths"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={newBaths}
                      onChange={e => {
                        const val = e.target.value;
                        if (val === "" || val === "0") setNewBaths("" as any);
                        else setNewBaths(Math.max(1, Number(val)));
                      }}
                      onBlur={e => {
                        if (!e.target.value || Number(e.target.value) < 1) setNewBaths(1);
                      }}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-2 py-1.5 sm:py-2 text-xs text-stone-800 focus:outline-hidden focus:border-indigo-500 focus:bg-white font-mono"
                    />
                  </div>
                </div>

                {/* Location Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Barangay sa Gumaca, Quezon *
                    </label>
                    <select
                      value={newNeighborhood}
                      onChange={e => {
                        const brgy = e.target.value;
                        setNewNeighborhood(brgy);
                      }}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-hidden focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white cursor-pointer"
                    >
                      {GUMACA_BARANGAYS.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      {prefLanguage === "tagalog" ? "Lokasyon / Landmark sa Gumaca *" : "General Location / Landmark in Gumaca *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={prefLanguage === "tagalog" ? "hal. Malapit sa SLSU Gumaca Campus" : "e.g. Near SLSU Gumaca, Barangay Tabing Dagat, Gumaca, Quezon"}
                      value={newAddress}
                      onChange={e => setNewAddress(e.target.value)}
                      className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-hidden focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white"
                    />
                    <p className="text-[10px] text-stone-500 italic mt-0.5">
                      🔒 {prefLanguage === "tagalog" ? "Payo: Maglagay ng landmark o kalsada sa Gumaca, Quezon (hal. 'Malapit sa SLSU Gate')." : "Tip: Enter a landmark or street in Gumaca, Quezon (e.g. 'Near SLSU Gumaca Main Gate')."}
                    </p>
                  </div>
                </div>

                {/* Interactive Map for Posting Location & GPS Pin */}
                <PostingLocationMap
                  lat={newCustomLat}
                  lng={newCustomLng}
                  onChangeLocation={(lat, lng) => {
                    setNewCustomLat(lat);
                    setNewCustomLng(lng);
                    setIsPinCustomized(true);
                  }}
                  neighborhood={newNeighborhood}
                  language={prefLanguage}
                />

                {/* Gender Accommodation Selection */}
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    {prefLanguage === "tagalog" ? "Uri ng Kasarian *" : "Gender Type *"}
                  </label>
                  <select
                    value={newGenderPolicy}
                    onChange={e => setNewGenderPolicy(e.target.value as "Both" | "Girls Only" | "Boys Only")}
                    className="bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1.5 sm:py-2 text-xs text-stone-800 focus:outline-hidden focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Both">{prefLanguage === "tagalog" ? "Lahat (Co-ed)" : "Both (Co-ed)"}</option>
                    <option value="Girls Only">{prefLanguage === "tagalog" ? "Pang-babae Lamang 👧" : "Girls Only 👧"}</option>
                    <option value="Boys Only">{prefLanguage === "tagalog" ? "Pang-lalaki Lamang 👦" : "Boys Only 👦"}</option>
                  </select>
                </div>

                {/* Description */}
                <div className="flex flex-col space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    {prefLanguage === "tagalog" ? "Deskripsyon at Detalye (Curfew, Kontak, atbp.)" : "Description & Details (Contact, Curfew, etc.)"}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={prefLanguage === "tagalog" ? "hal. Bukod na submeter sa kuryente. Malapit sa SLSU Gumaca Campus. Kontak: 09123456789." : "e.g. Separate electric meter. Near SLSU Gumaca Campus. Contact: 09123456789."}
                    value={newDescription}
                    onChange={e => setNewDescription(e.target.value)}
                    className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 focus:outline-hidden focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white resize-none"
                  />
                </div>

                {/* Photo Upload Section - Multiple Images */}
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-stone-700 font-bold">
                      <Camera className="h-4 w-4 text-pink-600" />
                      {prefLanguage === "tagalog" ? "Mga Litrato ng Tuluyan * (1 o higit pa)" : "Establishment Photos * (1 or more)"}
                    </span>
                    {newImageUrls.length > 0 && (
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="h-3 w-3" /> {newImageUrls.length} {prefLanguage === "tagalog" ? "Litrato" : "Photo(s)"}
                      </span>
                    )}
                  </label>

                  {/* Uploaded Images Grid */}
                  {newImageUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {newImageUrls.map((imageUrl, index) => (
                        <div key={index} className="relative aspect-video rounded-xl overflow-hidden border border-stone-200 shadow-md group">
                          <img
                            src={imageUrl}
                            alt={`Photo ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {index === 0 && (
                            <div className="absolute top-2 left-2 bg-pink-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                              {prefLanguage === "tagalog" ? "Main" : "Main"}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setNewImageUrls(prev => prev.filter((_, i) => i !== index));
                            }}
                            className="absolute top-2 right-2 bg-stone-900/80 hover:bg-red-600 text-white p-1.5 rounded-lg transition-all cursor-pointer shadow-md opacity-0 group-hover:opacity-100"
                            title="Remove Photo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <div className="absolute bottom-2 right-2 bg-stone-900/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Photo Button */}
                  <div className="border-2 border-dashed border-stone-200 hover:border-pink-400 bg-stone-50/70 rounded-2xl p-4 transition-all text-center relative group">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      id="establishment-photo-upload"
                      onChange={(e) => {
                        const files = e.target.files;
                        if (!files || files.length === 0) return;

                        Array.from(files).forEach((file) => {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === "string") {
                              setNewImageUrls(prev => [...prev, reader.result as string]);
                            }
                          };
                          reader.readAsDataURL(file);
                        });
                        e.target.value = ""; // Reset input
                      }}
                      className="hidden"
                    />

                    <label
                      htmlFor="establishment-photo-upload"
                      className="flex flex-col items-center justify-center py-5 cursor-pointer space-y-2 group"
                    >
                      <div className="w-12 h-12 bg-pink-50 group-hover:bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center transition-all shadow-xs">
                        <Plus className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-800 group-hover:text-pink-600 transition-colors">
                          {newImageUrls.length === 0
                            ? (prefLanguage === "tagalog" ? "Mag-upload ng Mga Litrato (Kahit Isang Litrato)" : "Upload Photos (At Least One Photo)")
                            : (prefLanguage === "tagalog" ? "+ Magdagdag pa ng Litrato" : "+ Add More Photos")
                          }
                        </p>
                        <p className="text-[10px] text-stone-400 mt-0.5">
                          {prefLanguage === "tagalog" ? "Pumili ng maraming litrato mula sa Gallery o Kamera (PNG, JPG, WEBP)" : "Select multiple photos from Gallery or Camera (PNG, JPG, WEBP)"}
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Optional Sample Presets Accordion / Fallback */}
                  <details className="text-stone-500 text-xs mt-1">
                    <summary className="cursor-pointer text-[10px] font-semibold text-stone-400 hover:text-stone-600 select-none">
                      {prefLanguage === "tagalog" ? "Wala pang litrato? Pumili sa Halimbawang Sampol (Opsyonal)" : "No photo yet? Choose from Sample Examples (Optional)"}
                    </summary>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-stone-100">
                      {IMAGE_PRESETS.map((preset) => (
                        <div
                          key={preset.url}
                          onClick={() => {
                            if (!newImageUrls.includes(preset.url)) {
                              setNewImageUrls(prev => [...prev, preset.url]);
                            }
                          }}
                          className="relative aspect-video rounded-xl overflow-hidden border border-stone-200 hover:border-stone-300 cursor-pointer transition-all hover:scale-[1.02]"
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-stone-900/60 p-1 text-[8px] text-white text-center font-medium truncate">
                            {preset.label}
                          </div>
                          {newImageUrls.includes(preset.url) && (
                            <div className="absolute top-1 right-1 bg-gradient-to-r from-pink-500 to-blue-600 text-white rounded-full p-0.5 shadow-md">
                              <Check className="h-2.5 w-2.5" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                </div>

                {/* Amenities checklist */}
                <div className="flex flex-col space-y-2">
                  <label className="text-[10px] lg:text-xs font-bold uppercase tracking-wider text-stone-400">
                    {prefLanguage === "tagalog" ? "Magdagdag ng Amenities / Serbiyo (Piliin ang nararapat)" : "Add Amenities / Features (Select all that apply)"}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 lg:gap-2.5">
                    {AMENITY_PRESETS.map((amenity) => {
                      const isChecked = newSelectedAmenities.includes(amenity);
                      return (
                        <button
                          key={amenity}
                          type="button"
                          onClick={() => toggleAmenity(amenity)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 lg:py-2 rounded-lg border text-left text-[11px] lg:text-xs transition-all cursor-pointer ${isChecked
                            ? "bg-pink-50 border-pink-200 text-pink-700 font-medium"
                            : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                            }`}
                        >
                          <div className={`w-3.5 h-3.5 lg:w-4 lg:h-4 rounded border flex items-center justify-center shrink-0 ${isChecked ? "bg-gradient-to-r from-pink-500 to-blue-600 border-transparent text-white" : "border-stone-300 bg-white"
                            }`}>
                            {isChecked && <Check className="h-2.5 w-2.5 lg:h-3 lg:w-3 stroke-[3]" />}
                          </div>
                          <span className="truncate">{amenity}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-stone-100 flex gap-2 lg:gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl py-2.5 lg:py-3 text-xs lg:text-sm font-semibold transition-all cursor-pointer"
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-pink-500 to-blue-600 hover:from-pink-600 hover:to-blue-700 text-white rounded-xl py-2.5 lg:py-3 text-xs lg:text-sm font-bold transition-all shadow-md shadow-pink-500/20 cursor-pointer"
                  >
                    {prefLanguage === "tagalog" ? "I-save at I-post ang Tuluyan 🚀" : "Save & Post Listing 🚀"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full-Screen Map Page */}
      <AnimatePresence>
        {showMapPage && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-0 z-50 bg-[#faf9f6] flex flex-col"
          >
            {/* Map Page Header */}
            <header className="bg-white border-b border-stone-200 px-3 py-2 sm:px-6 sm:py-4 flex items-center justify-between gap-2 shadow-xs shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="p-1.5 sm:p-2.5 bg-emerald-600 text-white rounded-xl shadow-md shadow-emerald-100 flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <h2 className="font-display font-bold text-stone-900 text-sm sm:text-lg leading-snug truncate">
                  {prefLanguage === "tagalog" ? "Mapa ng mga Tuluyan 🗺️" : "Gumaca Housing & Dormitory Map 🗺️"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowMapPage(false)}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{prefLanguage === "tagalog" ? "Isara ang Mapa" : "Close Map view"}</span>
                <span className="sm:hidden">Close</span>
              </button>
            </header>

            {/* Mobile Tab Switcher (Interactive Map vs Plotted List) */}
            <div className="lg:hidden flex border-b border-stone-200 bg-stone-100 p-1.5 gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMapTab("map")}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${mobileMapTab === "map"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white text-stone-600 hover:bg-stone-50 border border-stone-200"
                  }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{prefLanguage === "tagalog" ? "Interactive Map 🗺️" : "Interactive Map 🗺️"}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMapTab("list")}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${mobileMapTab === "list"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-stone-600 hover:bg-stone-50 border border-stone-200"
                  }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>{prefLanguage === "tagalog" ? `Listahan (${processedProperties.length})` : `Listings (${processedProperties.length})`}</span>
              </button>
            </div>

            {/* Map Page Content Area */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
              {/* Left Side: Plotted Listings sidebar */}
              <div className={`w-full lg:w-96 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 flex flex-col h-full overflow-hidden ${mobileMapTab === "list" ? "flex" : "hidden lg:flex"
                }`}>
                <div className="p-3 sm:p-4 border-b border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/60 flex justify-between items-center shrink-0">
                  <span className="text-xs font-mono font-bold text-stone-500 dark:text-stone-400">
                    {processedProperties.length} {prefLanguage === "tagalog" ? "Pla-notted na Tuluyan" : "Student Listings Plotted"}
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 font-bold px-2 py-0.5 rounded border border-emerald-100/55 dark:border-emerald-800/60 animate-pulse">
                    {prefLanguage === "tagalog" ? "Pindutin ang pin sa mapa" : "Click pins on map to select"}
                  </span>
                </div>

                {/* Scrollable list of properties on map */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                  {processedProperties.length === 0 ? (
                    <div className="text-center py-12 px-4 text-stone-400 text-xs font-light">
                      {prefLanguage === "tagalog" ? "Walang boarding house na tumugma. Subukang baguhin ang mga filter!" : "No boarding houses fit your search query. Adjust the keyword search on the main dashboard!"}
                    </div>
                  ) : (
                    processedProperties.map((p) => {
                      const isSelected = selectedProperty?.id === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedProperty(p);
                            setMobileMapTab("map");
                          }}
                          className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all cursor-pointer ${isSelected
                            ? "bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700 ring-2 ring-indigo-500/20 shadow-xs"
                            : "bg-white dark:bg-stone-800/70 border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600"
                            }`}
                        >
                          <div className="flex gap-3">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-14 h-14 object-cover rounded-lg bg-stone-100 dark:bg-stone-700 shrink-0 border border-stone-100 dark:border-stone-700"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="inline-block text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded tracking-wide mb-1">
                                ₱{p.price.toLocaleString()} / mo
                              </span>
                              <h4 className="font-sans font-semibold text-xs text-stone-900 dark:text-stone-100 truncate">
                                {p.title}
                              </h4>
                              <p className="text-[10px] text-stone-400 dark:text-stone-500 font-light truncate mt-0.5">
                                {p.address}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Side: Interactive Map Frame */}
              <div className={`flex-1 bg-stone-50 p-1.5 sm:p-4 lg:p-6 flex flex-col h-full relative overflow-hidden ${mobileMapTab === "map" ? "flex" : "hidden lg:flex"
                }`}>
                <div className="flex-1 bg-white border border-stone-200 rounded-xl sm:rounded-2xl shadow-xs overflow-hidden relative">
                  <NeighborhoodMap
                    properties={processedProperties}
                    selectedProperty={selectedProperty}
                    onSelectProperty={(prop) => {
                      setSelectedProperty(prop);
                      if (!prop) {
                        setSelectedSchoolIdForMap("none");
                      }
                    }}
                    onOpenDetails={(prop) => {
                      setSelectedProperty(prop);
                      setDetailModalProperty(prop);
                    }}
                    selectedSchoolId={selectedSchoolIdForMap}
                    showNotif={showNotif}
                    isAdmin={userSession?.role === "admin"}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Profile & Account Settings Modal */}
      <AnimatePresence>
        {showProfileModal && userSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-2xl max-w-md w-full overflow-hidden my-auto max-h-[75vh] md:max-h-[88vh] flex flex-col text-stone-800 dark:text-stone-100"
            >
              {/* Modal Header */}
              <div className="bg-stone-900 dark:bg-stone-950 text-white p-3.5 sm:p-4 relative flex items-center justify-between gap-3 shrink-0 border-b border-stone-800">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-10 w-10 bg-gradient-to-tr from-pink-500 to-blue-600 rounded-xl flex items-center justify-center text-lg shadow-md shadow-pink-500/20 shrink-0 overflow-hidden">
                    {userSession.avatar && (userSession.avatar.startsWith("data:image/") || userSession.avatar.startsWith("http")) ? (
                      <img src={userSession.avatar} alt={userSession.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      userSession.avatar || (userSession.role === "student" ? "🎓" : "🏠")
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="font-display font-bold text-sm text-white truncate">
                        {profileTab === "profile" && t("profileTitle")}
                        {profileTab === "menu" && (prefLanguage === "tagalog" ? "Settings" : "Settings")}
                        {profileTab === "settings" && (prefLanguage === "tagalog" ? "Seguridad at Password" : "Security & Password")}
                        {profileTab === "notifications" && (prefLanguage === "tagalog" ? "Preferences at Display" : "Preferences & Display")}
                      </h2>
                      <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full border ${userSession.role === "student"
                        ? "bg-pink-950/80 text-pink-300 border-pink-800"
                        : "bg-blue-950/80 text-blue-300 border-blue-800"
                        }`}>
                        {userSession.role === "student" ? t("studentAccount") : userSession.role === "landlord" ? t("landlordAccount") : userSession.role === "admin" ? "ADMIN ACCOUNT" : "GUEST"}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-300 font-light truncate mt-0.5">
                      {userSession.name} (@{userSession.username})
                    </p>
                  </div>
                </div>

                {/* Header Actions: Close */}
                <div className="flex items-center gap-1 shrink-0 relative">
                  {/* Close Modal Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileModal(false);
                      setShowProfileMoreMenu(false);
                    }}
                    className="text-stone-400 hover:text-white p-1 rounded-full hover:bg-stone-800 transition-colors cursor-pointer"
                    title={t("close")}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>



              {/* Modal Body & Form */}
              <form onSubmit={handleSaveProfile} className="p-3.5 space-y-3 overflow-y-auto flex-1">
                {profileSuccessMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-emerald-800 text-xs font-medium"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{profileSuccessMsg}</span>
                  </motion.div>
                )}

                {/* TAB 1: Profile Info */}
                {profileTab === "profile" && (
                  <div className="space-y-4">
                    {/* Profile Photo Upload & Header Card - MLBB Light Style */}
                    <div className="p-5 bg-gradient-to-b from-stone-50 via-pink-50/50 to-stone-50 dark:from-stone-900 dark:via-pink-950/20 dark:to-stone-900 text-stone-800 dark:text-stone-100 rounded-2xl flex flex-col items-center text-center space-y-3 shadow-xs border border-stone-200/90 dark:border-stone-800 relative overflow-hidden">
                      {/* Blurred Photo Backdrop if photo is set */}
                      {profileEditAvatar && (profileEditAvatar.startsWith("data:image/") || profileEditAvatar.startsWith("http")) && (
                        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-2xl">
                          <img
                            src={profileEditAvatar}
                            alt="Background"
                            className="w-full h-full object-cover scale-150 blur-2xl opacity-35 dark:opacity-20"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-white/25 dark:bg-black/40" />
                        </div>
                      )}

                      <div className="text-[10px] font-bold uppercase tracking-widest text-pink-600 dark:text-pink-400 flex items-center gap-1.5 z-10">
                        <Camera className="h-3.5 w-3.5 text-pink-500 dark:text-pink-400" />
                        <span>{prefLanguage === "tagalog" ? "Larawan sa Profile at Frame" : "Profile Picture & Avatar Frame"}</span>
                      </div>

                      {/* Interactive MLBB Circular Avatar with Frame Ring & Camera Overlay Badge */}
                      <div className="relative group z-10 my-1">
                        <label className="cursor-pointer block relative">
                          {/* MLBB Golden/Pink Halo Frame Ring */}
                          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-pink-500 via-rose-400 to-amber-300 shadow-lg shadow-pink-500/20 group-hover:scale-105 transition-all duration-300">
                            <div className="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center border-2 border-white relative">
                              {profileEditAvatar && (profileEditAvatar.startsWith("data:image/") || profileEditAvatar.startsWith("http")) ? (
                                <img src={profileEditAvatar} alt="Profile" className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="text-4xl">{profileEditAvatar || (userSession.role === "student" ? "🎓" : "🏠")}</span>
                              )}

                              {/* Hover Overlay Camera */}
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Camera className="h-8 w-8 text-white drop-shadow-md" />
                              </div>
                            </div>
                          </div>

                          {/* MLBB Style Floating Camera Badge at Bottom Right */}
                          <div className="absolute bottom-0 right-0 bg-gradient-to-r from-pink-500 to-rose-600 text-white p-2 rounded-full shadow-md border-2 border-white group-hover:scale-110 transition-transform flex items-center justify-center">
                            <Camera className="h-4 w-4" />
                          </div>

                          {/* Hidden File Input */}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 5 * 1024 * 1024) {
                                showNotif({ type: "error", title: "Image Too Large", message: prefLanguage === "tagalog" ? "Masyadong malaki ang larawan. Pumili ng mas mababa sa 5MB." : "Image too large. Select under 5MB." });
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = (evt) => {
                                if (evt.target?.result) setProfileEditAvatar(evt.target.result as string);
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>

                      <p className="text-[11px] text-stone-600 font-medium z-10">
                        {prefLanguage === "tagalog" ? "Pindutin ang larawan para mag-upload mula sa Gallery" : "Tap picture to upload from gallery"}
                      </p>

                      {/* Action Buttons */}
                      <div className="flex items-center justify-center gap-2 flex-wrap z-10 pt-1">
                        {profileEditAvatar && (profileEditAvatar.startsWith("data:image/") || profileEditAvatar.startsWith("http")) && (
                          <button
                            type="button"
                            onClick={() => setProfileEditAvatar(userSession.role === "student" ? "🎓" : "🏠")}
                            className="px-3 py-2 text-xs text-stone-600 hover:text-red-600 hover:bg-red-50 rounded-xl font-bold border border-stone-200 transition-colors"
                          >
                            {prefLanguage === "tagalog" ? "Alisin" : "Remove"}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <User className="h-3 w-3 text-stone-400" />
                          {t("fullName")}
                        </label>
                        <input
                          type="text"
                          required
                          value={profileEditName}
                          onChange={(e) => setProfileEditName(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder={t("fullName")}
                        />
                      </div>

                      {/* Username (Read Only) */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <Lock className="h-3 w-3 text-stone-400" />
                            Username
                          </span>
                          <span className="text-[9px] text-stone-400 dark:text-stone-500 font-normal">{prefLanguage === "tagalog" ? "Hindi Mababago" : "Fixed ID"}</span>
                        </label>
                        <input
                          type="text"
                          disabled
                          value={userSession.username}
                          className="w-full bg-stone-100 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700/80 rounded-xl px-3 py-2 text-xs text-stone-500 dark:text-stone-400 font-mono cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Email Address */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <Mail className="h-3 w-3 text-stone-400" />
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={profileEditEmail}
                          onChange={(e) => setProfileEditEmail(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder="email@example.com"
                        />
                      </div>

                      {/* Mobile Phone */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <Phone className="h-3 w-3 text-stone-400" />
                          {prefLanguage === "tagalog" ? "Numero ng Telepono / Mobile" : "Mobile Number"}
                        </label>
                        <input
                          type="tel"
                          value={profileEditMobile}
                          onChange={(e) => setProfileEditMobile(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none"
                          placeholder="09123456789"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Address in Gumaca */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-stone-400" />
                          {prefLanguage === "tagalog" ? "Barangay / Tirahan sa Gumaca" : "Barangay / Address in Gumaca"}
                        </label>
                        <input
                          type="text"
                          value={profileEditAddress}
                          onChange={(e) => setProfileEditAddress(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder="e.g. Brgy. Mabini, Gumaca, Quezon"
                        />
                      </div>

                      {/* Emergency Contact */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <PhoneCall className="h-3 w-3 text-stone-400" />
                          {prefLanguage === "tagalog" ? "Emergency Contact / Magulang" : "Emergency Contact / Guardian"}
                        </label>
                        <input
                          type="text"
                          value={profileEditEmergencyContact}
                          onChange={(e) => setProfileEditEmergencyContact(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder={userSession.role === "student" ? "Pangalan at Numero ng Magulang/Guardian" : "Barangay / Office Contact"}
                        />
                      </div>
                    </div>

                    {/* Facebook Profile Link / Messenger */}
                    <div className="space-y-2">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <Facebook className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          Facebook Name <span className="text-stone-400 font-normal normal-case ml-1">(para sa display)</span>
                        </label>
                        <input
                          type="text"
                          value={profileEditFacebook}
                          onChange={(e) => setProfileEditFacebook(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder="e.g. Lorena Dacup"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                          <Facebook className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          Facebook Link <span className="text-stone-400 font-normal normal-case ml-1">(optional — para sa clickable button)</span>
                        </label>
                        <input
                          type="text"
                          value={profileEditFacebookLink}
                          onChange={(e) => setProfileEditFacebookLink(e.target.value)}
                          className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                          placeholder="e.g. facebook.com/lorena.dacup"
                        />
                        <details className="mt-0.5">
                          <summary className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold cursor-pointer select-none">Paano makuha ang iyong FB link? 👆</summary>
                          <div className="mt-1.5 p-2.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-[10px] text-stone-600 dark:text-stone-300 space-y-1 leading-relaxed">
                            <p>1. 📱 Buksan ang <strong>Facebook app</strong></p>
                            <p>2. 👤 I-tap ang iyong <strong>profile picture</strong></p>
                            <p>3. ··· I-tap ang <strong>"···"</strong> (three dots)</p>
                            <p>4. 🔗 I-tap ang <strong>"Copy Link"</strong></p>
                            <p>5. 📋 I-paste dito</p>
                          </div>
                        </details>
                      </div>
                    </div>

                    {/* School / Institution / Business */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                        {userSession.role === "student" ? (
                          <GraduationCap className="h-3 w-3 text-stone-400" />
                        ) : (
                          <Building className="h-3 w-3 text-stone-400" />
                        )}
                        {userSession.role === "student" ? (prefLanguage === "tagalog" ? "Paaralan / Trabaho / Unibersidad" : "School / Workplace / College") : (prefLanguage === "tagalog" ? "Pangalan ng Negosyo / Tuluyan" : "Housing Business Name")}
                      </label>
                      <input
                        type="text"
                        value={profileEditSchool}
                        onChange={(e) => setProfileEditSchool(e.target.value)}
                        className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-medium outline-none"
                        placeholder={userSession.role === "student" ? "SLSU Gumaca / PUP / Empleyado sa Bayan" : "Dormitory / Apartment Name"}
                      />
                    </div>

                    {/* Short Bio / Description */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                        {prefLanguage === "tagalog" ? "Maikling Tungkol sa Sarili / Bio" : "Short Bio / Note"}
                      </label>
                      <textarea
                        rows={3}
                        value={profileEditBio}
                        onChange={(e) => setProfileEditBio(e.target.value)}
                        className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-normal resize-none outline-none"
                        placeholder={prefLanguage === "tagalog" ? "Ipakilala ang sarili o mag-iwan ng maikling tala..." : "Introduce yourself or leave a short note..."}
                      />
                    </div>

                    {/* Rental Preferences Section (Tenants only) */}
                    {userSession.role === "student" && (
                      <div className="pt-3.5 border-t border-stone-200/80 dark:border-stone-700/80 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🏠</span>
                          <span className="text-xs font-bold text-stone-800 dark:text-stone-100 uppercase tracking-wide">Rental Preferences</span>
                          <span className="text-[10px] text-stone-400 font-medium">— visible to landlords</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          {/* Age */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">🎂 Age</label>
                            <input type="number" min="15" max="60" placeholder="e.g. 20" value={profileEditAge} onChange={e => setProfileEditAge(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none" />
                          </div>
                          {/* Gender */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">⚧ Gender</label>
                            <select value={profileEditGender} onChange={e => setProfileEditGender(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="">Select...</option>
                              <option value="Female">Female</option>
                              <option value="Male">Male</option>
                              <option value="Prefer not to say">Prefer not to say</option>
                            </select>
                          </div>
                          {/* Occupation */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">💼 Occupation</label>
                            <select value={profileEditOccupation} onChange={e => setProfileEditOccupation(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="">Select...</option>
                              <option value="College Student">College Student</option>
                              <option value="Senior High Student">Senior High Student</option>
                              <option value="Working Student">Working Student</option>
                              <option value="Employee">Employee</option>
                              <option value="Self-employed">Self-employed</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          {/* Preferred Location */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">📍 Preferred Location</label>
                            <select value={profileEditPrefLocation} onChange={e => setProfileEditPrefLocation(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="">Any barangay</option>
                              <option value="Near SLSU">Near SLSU</option>
                              <option value="Near EQC">Near EQC</option>
                              <option value="Near PIAT">Near PIAT</option>
                              <option value="Near GNHS">Near GNHS</option>
                              <option value="Near Holy Child">Near Holy Child</option>
                              <option value="Brgy. Tabing Dagat">Brgy. Tabing Dagat</option>
                              <option value="Brgy. Mabini">Brgy. Mabini</option>
                              <option value="Brgy. Pipisik">Brgy. Pipisik</option>
                              <option value="Anywhere in Gumaca">Anywhere in Gumaca</option>
                            </select>
                          </div>
                          {/* Property Type */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">🏢 Property Type</label>
                            <select value={profileEditPrefType} onChange={e => setProfileEditPrefType(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="">Any type</option>
                              <option value="Boarding House">Boarding House</option>
                              <option value="Apartment">Apartment</option>
                              <option value="Dormitory">Dormitory</option>
                              <option value="Bedspace">Bedspace</option>
                            </select>
                          </div>
                          {/* Occupants */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">👥 Occupants</label>
                            <select value={profileEditOccupants} onChange={e => setProfileEditOccupants(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="1">1 (Solo)</option>
                              <option value="2">2</option>
                              <option value="3">3</option>
                              <option value="4+">4+</option>
                            </select>
                          </div>
                          {/* Budget Min */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">💰 Budget Min (₱)</label>
                            <input type="number" min="0" placeholder="e.g. 2000" value={profileEditBudgetMin} onChange={e => setProfileEditBudgetMin(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none" />
                          </div>
                          {/* Budget Max */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">💰 Budget Max (₱)</label>
                            <input type="number" min="0" placeholder="e.g. 5000" value={profileEditBudgetMax} onChange={e => setProfileEditBudgetMax(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none" />
                          </div>
                          {/* Move-in */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">📅 Move-in Date</label>
                            <input type="month" value={profileEditMoveIn} onChange={e => setProfileEditMoveIn(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none" />
                          </div>
                          {/* Stay Duration */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">⏳ Length of Stay</label>
                            <select value={profileEditStayDuration} onChange={e => setProfileEditStayDuration(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 outline-none">
                              <option value="">Not sure yet</option>
                              <option value="1-3 months">1–3 months</option>
                              <option value="3-6 months">3–6 months</option>
                              <option value="6 months - 1 year">6 months – 1 year</option>
                              <option value="1 year or more">1 year or more</option>
                            </select>
                          </div>
                        </div>

                        {/* Lifestyle toggles */}
                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">🐾 Pets</label>
                            <div className="flex gap-2">
                              {["yes", "no"].map(v => (
                                <button key={v} type="button" onClick={() => setProfileEditPets(v)}
                                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${profileEditPets === v ? "bg-pink-500 border-pink-400 text-white" : "bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-pink-300"}`}>
                                  {v === "yes" ? "Yes 🐾" : "No"}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500">🚬 Smoking</label>
                            <div className="flex gap-2">
                              {["yes", "no"].map(v => (
                                <button key={v} type="button" onClick={() => setProfileEditSmoking(v)}
                                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${profileEditSmoking === v ? "bg-pink-500 border-pink-400 text-white" : "bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-pink-300"}`}>
                                  {v === "yes" ? "Yes 🚬" : "No"}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Business Permit & Verification Proof Section (Landlords only) */}
                    {userSession.role === "landlord" && (
                      <div className="pt-3.5 border-t border-stone-200/80 dark:border-stone-700/80 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-100 uppercase tracking-wide">
                              {prefLanguage === "tagalog" ? "Business Permit at Katibayan (Proof)" : "Business Permit & Proof Documents"}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-600 dark:text-stone-300 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 px-2.5 py-0.5 rounded-full">
                            <ShieldCheck className="h-3 w-3 text-stone-500 shrink-0" />
                            {profileEditPermitStatus || (prefLanguage === "tagalog" ? "Hindi pa nafi-fill out" : "Not Provided")}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5">
                          {/* Permit / Document Number */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                              <Award className="h-3 w-3 text-stone-400 shrink-0" />
                              {prefLanguage === "tagalog" ? "Numero ng Mayor's / Business Permit" : "Mayor's / Business Permit No."}
                            </label>
                            <input
                              type="text"
                              value={profileEditPermitNo}
                              onChange={(e) => setProfileEditPermitNo(e.target.value)}
                              className="w-full bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 focus:bg-white dark:focus:bg-stone-800 rounded-xl px-3 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none"
                              placeholder="e.g. BP-2026-GUM-8842"
                            />
                          </div>

                          {/* Upload Attachment File */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
                              <FileText className="h-3 w-3 text-stone-400 shrink-0" />
                              {prefLanguage === "tagalog" ? "Kopyang Permit / Dokumento (Attachment)" : "Proof Document / Permit File"}
                            </label>
                            <div className="relative flex items-center">
                              <input
                                type="file"
                                id="profile-permit-file-upload"
                                className="hidden"
                                accept="image/*,.pdf"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setProfileEditPermitFile(file.name);
                                    setProfileEditPermitStatus(prefLanguage === "tagalog" ? "Naka-upload (Para sa Review)" : "Uploaded - Pending Review");
                                  }
                                }}
                              />
                              <label
                                htmlFor="profile-permit-file-upload"
                                className="w-full bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-700 dark:text-stone-200 font-medium flex items-center justify-between cursor-pointer transition-colors"
                              >
                                <span className="truncate max-w-[160px] font-mono text-[11px] text-stone-600 dark:text-stone-300">
                                  {profileEditPermitFile || (prefLanguage === "tagalog" ? "Pumili ng permit file..." : "Choose permit file...")}
                                </span>
                                <span className="flex items-center gap-1 text-[10px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/50 px-2 py-0.5 rounded-md shrink-0">
                                  <Upload className="h-3 w-3" />
                                  {prefLanguage === "tagalog" ? "I-upload" : "Upload"}
                                </span>
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* File Document Attached Banner */}
                        {profileEditPermitFile && (
                          <div className="p-2.5 bg-stone-50 border border-stone-200/80 rounded-xl flex items-center justify-between text-xs text-stone-700">
                            <div className="flex items-center gap-2 truncate">
                              <FileText className="h-4 w-4 text-pink-600 shrink-0" />
                              <span className="font-mono text-[11px] font-medium text-stone-800 truncate">{profileEditPermitFile}</span>
                            </div>
                            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md shrink-0">
                              {prefLanguage === "tagalog" ? "Naka-attach na Katibayan" : "Attached Proof"}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: Settings Menu — Security, Preferences, Notifications */}
                {profileTab === "menu" && (
                  <div className="space-y-2">
                    {/* Security & Password Card — hidden for guests */}
                    {userSession.role !== "guest" && (
                    <button
                      type="button"
                      onClick={() => { setProfileTab("settings"); setShowProfileMoreMenu(false); }}
                      className="w-full flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 hover:bg-amber-50 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-amber-300 dark:hover:border-amber-700 rounded-2xl transition-all group cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-950/50 dark:to-orange-950/50 rounded-xl border border-amber-200 dark:border-amber-800 group-hover:scale-110 transition-transform">
                          <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                            {prefLanguage === "tagalog" ? "Seguridad at Password" : "Security & Password"}
                          </div>
                          <div className="text-[10px] text-stone-500 dark:text-stone-400 font-light">
                            {prefLanguage === "tagalog" ? "Password, 2FA, at Security PIN" : "Password, 2FA, and Security PIN"}
                          </div>
                        </div>
                      </div>
                      <ChevronDown className="h-4 w-4 text-stone-400 group-hover:text-amber-500 -rotate-90 transition-colors shrink-0" />
                    </button>
                    )}

                    {/* Preferences & Display Card */}
                    <button
                      type="button"
                      onClick={() => { setProfileTab("notifications"); setShowProfileMoreMenu(false); }}
                      className="w-full flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 hover:bg-blue-50 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl transition-all group cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-950/50 dark:to-indigo-950/50 rounded-xl border border-blue-200 dark:border-blue-800 group-hover:scale-110 transition-transform">
                          <SlidersHorizontal className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                            {prefLanguage === "tagalog" ? "Preferences at Display" : "Preferences & Display"}
                          </div>
                          <div className="text-[10px] text-stone-500 dark:text-stone-400 font-light">
                            {prefLanguage === "tagalog" ? "Tema, Wika, at Mapa" : "Theme, Language, and Map"}
                          </div>
                        </div>
                      </div>
                      <ChevronDown className="h-4 w-4 text-stone-400 group-hover:text-blue-500 -rotate-90 transition-colors shrink-0" />
                    </button>

                    {/* Notifications Card */}
                    <button
                      type="button"
                      onClick={() => { setProfileTab("notifications"); setShowProfileMoreMenu(false); }}
                      className="w-full flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 hover:bg-emerald-50 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:border-emerald-300 dark:hover:border-emerald-700 rounded-2xl transition-all group cursor-pointer active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-950/50 dark:to-green-950/50 rounded-xl border border-emerald-200 dark:border-emerald-800 group-hover:scale-110 transition-transform">
                          <Bell className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                            {prefLanguage === "tagalog" ? "Mga Notipikasyon" : "Notifications"}
                          </div>
                          <div className="text-[10px] text-stone-500 dark:text-stone-400 font-light">
                            {prefLanguage === "tagalog" ? "Email at SMS alerts" : "Email and SMS alerts"}
                          </div>
                        </div>
                      </div>
                      <ChevronDown className="h-4 w-4 text-stone-400 group-hover:text-emerald-500 -rotate-90 transition-colors shrink-0" />
                    </button>
                  </div>
                )}

                {/* TAB 2: Security & Password */}
                {profileTab === "settings" && (
                  <div className="space-y-4">
                    {/* Security Success / Error Messages */}
                    {securityMsg && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{securityMsg}</span>
                      </div>
                    )}
                    {securityErrorMsg && (
                      <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                        <span>{securityErrorMsg}</span>
                      </div>
                    )}

                    {/* Security Health Status Card */}
                    <div className="p-4 bg-gradient-to-r from-stone-900 via-pink-950 to-stone-900 text-white rounded-2xl shadow-md border border-stone-800 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                            <ShieldCheck className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-stone-100">
                              {prefLanguage === "tagalog" ? "Status ng Account Security" : "Account Security Status"}
                            </h4>
                            <p className="text-[10px] text-stone-300">
                              {prefLanguage === "tagalog" ? "Protektado ng end-to-end encryption" : "Protected with end-to-end encryption"}
                            </p>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[10px] rounded-full flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          {is2FAEnabled
                            ? (prefLanguage === "tagalog" ? "HIGH SECURITY 🛡️" : "HIGH SECURITY 🛡️")
                            : (prefLanguage === "tagalog" ? "PROTECTED 🟢" : "PROTECTED 🟢")}
                        </span>
                      </div>

                      {/* Security Features Overview Badges */}
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-stone-800/80 text-[10px]">
                        <div className="bg-stone-800/60 p-2 rounded-xl text-center border border-stone-700/50">
                          <span className="text-stone-400 block text-[9px] uppercase font-bold">{prefLanguage === "tagalog" ? "Password" : "Password"}</span>
                          <span className="font-bold text-emerald-400">{profileEditPassword ? (prefLanguage === "tagalog" ? "Naka-set 🔒" : "Configured 🔒") : (prefLanguage === "tagalog" ? "Aktibo 🟢" : "Active 🟢")}</span>
                        </div>
                        <div className="bg-stone-800/60 p-2 rounded-xl text-center border border-stone-700/50">
                          <span className="text-stone-400 block text-[9px] uppercase font-bold">2FA (SMS/OTP)</span>
                          <span className={`font-bold ${is2FAEnabled ? "text-emerald-400" : "text-amber-400"}`}>
                            {is2FAEnabled ? (prefLanguage === "tagalog" ? "Naka-ON 🟢" : "ON 🟢") : (prefLanguage === "tagalog" ? "Naka-OFF ⚪" : "OFF ⚪")}
                          </span>
                        </div>
                        <div className="bg-stone-800/60 p-2 rounded-xl text-center border border-stone-700/50">
                          <span className="text-stone-400 block text-[9px] uppercase font-bold">4-Digit PIN</span>
                          <span className="font-bold text-pink-300">{securityPin ? (prefLanguage === "tagalog" ? "Naka-set 🔑" : "Set 🔑") : (prefLanguage === "tagalog" ? "Wala pa" : "Not Set")}</span>
                        </div>
                      </div>
                    </div>

                    {/* Section 1: Change Password & Password Strength Meter */}
                    <div className="bg-stone-50/80 dark:bg-stone-800/80 p-3.5 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 space-y-3">
                      <div className="flex items-center gap-2 border-b border-stone-200/60 dark:border-stone-700/60 pb-2">
                        <KeyRound className="h-4 w-4 text-pink-600 dark:text-pink-400 shrink-0" />
                        <h4 className="font-bold text-xs text-stone-900 dark:text-stone-100">
                          {prefLanguage === "tagalog" ? "Pagbabago ng Password" : "Change Password"}
                        </h4>
                      </div>

                      {/* Kasalukuyang Password (Current Password) */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          {prefLanguage === "tagalog" ? "Kasalukuyang Password (I-type para kumpirmahin)" : "Current Password (Optional)"}
                        </label>
                        <div className="relative">
                          <input
                            type={showProfileCurrentPassword ? "text" : "password"}
                            value={profileCurrentPassword}
                            onChange={(e) => setProfileCurrentPassword(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl pl-3 pr-10 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none"
                            placeholder={prefLanguage === "tagalog" ? "I-type ang kasalukuyang password" : "Type current password"}
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfileCurrentPassword(!showProfileCurrentPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            {showProfileCurrentPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Bagong Password */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          {prefLanguage === "tagalog" ? "Bagong Password" : "New Password"}
                        </label>
                        <div className="relative">
                          <input
                            type={showProfilePassword ? "text" : "password"}
                            value={profileEditPassword}
                            onChange={(e) => setProfileEditPassword(e.target.value)}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl pl-3 pr-10 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none"
                            placeholder={prefLanguage === "tagalog" ? "I-type ang bagong password" : "Type new password"}
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfilePassword(!showProfilePassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            {showProfilePassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm New Password */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            {prefLanguage === "tagalog" ? "Kumpirmahin ang Bagong Password" : "Confirm New Password"}
                          </label>
                          {profileEditPassword && profileConfirmPassword && (
                            <span className={`text-[10px] font-bold ${profileEditPassword === profileConfirmPassword ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {profileEditPassword === profileConfirmPassword
                                ? (prefLanguage === "tagalog" ? "✓ Nagmamatch" : "✓ Match")
                                : (prefLanguage === "tagalog" ? "✕ Hindi Nagmamatch" : "✕ Doesn't Match")}
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            type={showProfileConfirmPassword ? "text" : "password"}
                            value={profileConfirmPassword}
                            onChange={(e) => setProfileConfirmPassword(e.target.value)}
                            className={`w-full bg-white dark:bg-stone-900 border rounded-xl pl-3 pr-10 py-2 text-xs text-stone-800 dark:text-stone-100 font-mono outline-none ${profileConfirmPassword && profileEditPassword !== profileConfirmPassword
                              ? "border-rose-300 dark:border-rose-700 focus:border-rose-500"
                              : "border-stone-200 dark:border-stone-700 focus:border-pink-500"
                              }`}
                            placeholder={prefLanguage === "tagalog" ? "I-type muli ang bagong password" : "Re-type new password"}
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfileConfirmPassword(!showProfileConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            {showProfileConfirmPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Interactive Password Strength Meter */}
                      {profileEditPassword && (
                        <div className="p-2.5 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/80 dark:border-stone-700/80 space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-stone-600 dark:text-stone-300">
                              {prefLanguage === "tagalog" ? "Lakas ng Password:" : "Password Strength:"}
                            </span>
                            <span className={`font-bold ${profileEditPassword.length < 6
                              ? "text-rose-600 dark:text-rose-400"
                              : profileEditPassword.length >= 8 && /[0-9]/.test(profileEditPassword) && /[A-Z]/.test(profileEditPassword)
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-amber-600 dark:text-amber-400"
                              }`}>
                              {profileEditPassword.length < 6
                                ? (prefLanguage === "tagalog" ? "Mahina 🔴" : "Weak 🔴")
                                : profileEditPassword.length >= 8 && /[0-9]/.test(profileEditPassword) && /[A-Z]/.test(profileEditPassword)
                                  ? (prefLanguage === "tagalog" ? "Matatag / Malakas 🟢" : "Strong 🟢")
                                  : (prefLanguage === "tagalog" ? "Katamtaman 🟡" : "Fair 🟡")}
                            </span>
                          </div>

                          {/* Colored Progress Bar */}
                          <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${profileEditPassword.length < 6
                                ? "w-1/4 bg-rose-500"
                                : profileEditPassword.length >= 8 && /[0-9]/.test(profileEditPassword) && /[A-Z]/.test(profileEditPassword)
                                  ? "w-full bg-emerald-500"
                                  : "w-2/3 bg-amber-500"
                                }`}
                            ></div>
                          </div>

                          {/* Criteria Checklist */}
                          <div className="grid grid-cols-2 gap-1.5 text-[10px] text-stone-600 dark:text-stone-300 pt-1">
                            <span className={`flex items-center gap-1 ${profileEditPassword.length >= 8 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-stone-400"}`}>
                              {profileEditPassword.length >= 8 ? "✓" : "○"} {prefLanguage === "tagalog" ? "8+ na letra" : "8+ characters"}
                            </span>
                            <span className={`flex items-center gap-1 ${/[0-9]/.test(profileEditPassword) ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-stone-400"}`}>
                              {/[0-9]/.test(profileEditPassword) ? "✓" : "○"} {prefLanguage === "tagalog" ? "May numero (0-9)" : "Includes numbers"}
                            </span>
                            <span className={`flex items-center gap-1 ${/[A-Z]/.test(profileEditPassword) ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-stone-400"}`}>
                              {/[A-Z]/.test(profileEditPassword) ? "✓" : "○"} {prefLanguage === "tagalog" ? "May malaking letra (A-Z)" : "Capital letters"}
                            </span>
                            <span className={`flex items-center gap-1 ${/[^A-Za-z0-9]/.test(profileEditPassword) ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-stone-400"}`}>
                              {/[^A-Za-z0-9]/.test(profileEditPassword) ? "✓" : "○"} {prefLanguage === "tagalog" ? "Special symbol (!@#$)" : "Special symbol"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Section 2: Two-Factor Authentication (2FA) */}
                    <div className="p-3.5 bg-stone-50/80 dark:bg-stone-800/80 border border-stone-200/80 dark:border-stone-700/80 rounded-2xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 bg-pink-100 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 rounded-xl shrink-0">
                          <Smartphone className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
                            {prefLanguage === "tagalog" ? "Two-Factor Authentication (2FA)" : "Two-Factor Authentication"}
                          </span>
                          <span className="text-[10px] text-stone-500 dark:text-stone-400 block leading-tight">
                            {prefLanguage === "tagalog"
                              ? "Hihingi ng SMS / Email OTP verification bago mag-login sa bagong cellphone o computer."
                              : "Require SMS or Email OTP verification when logging in from new devices."}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const nextState = !is2FAEnabled;
                          setIs2FAEnabled(nextState);
                          localStorage.setItem("casafinder_2fa", JSON.stringify(nextState));
                          setSecurityMsg(
                            nextState
                              ? (prefLanguage === "tagalog" ? "Naka-ON na ang Two-Factor Authentication (2FA)! 🔒" : "2-Factor Authentication enabled! 🔒")
                              : (prefLanguage === "tagalog" ? "Naka-OFF na ang Two-Factor Authentication." : "2-Factor Authentication disabled.")
                          );
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${is2FAEnabled ? "bg-gradient-to-r from-pink-500 to-blue-600" : "bg-stone-300 dark:bg-stone-700"
                          }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${is2FAEnabled ? "translate-x-5" : "translate-x-0"
                            }`}
                        />
                      </button>
                    </div>

                    {/* Section 3: 4-Digit Quick Security PIN */}
                    <div className="p-3.5 bg-stone-50/80 dark:bg-stone-800/80 border border-stone-200/80 dark:border-stone-700/80 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Fingerprint className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                            {prefLanguage === "tagalog" ? "4-Digit Security PIN" : "4-Digit Security PIN"}
                          </span>
                        </div>
                        <span className="text-[10px] text-pink-700 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/50 px-2 py-0.5 rounded-md font-medium">
                          {prefLanguage === "tagalog" ? "Para sa mabilis na Kumpirmasyon" : "For Fast Confirmation"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <input
                            type={showSecurityPin ? "text" : "password"}
                            maxLength={4}
                            value={securityPin}
                            onChange={(e) => setSecurityPin(e.target.value.replace(/\D/g, ""))}
                            className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 focus:border-pink-500 rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest text-stone-800 dark:text-stone-100 outline-none"
                            placeholder="****"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecurityPin(!showSecurityPin)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                          >
                            {showSecurityPin ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <p className="text-[10px] text-stone-500 dark:text-stone-400 font-light">
                        {prefLanguage === "tagalog"
                          ? "Gamitin ang 4-digit PIN na ito para sa mabilis na pag-verify sa booking at reservation."
                          : "Use this 4-digit PIN for quick booking & landlord action verification."}
                      </p>
                    </div>

                    {/* Section 4: Active Devices & Session Log */}
                    <div className="p-3.5 bg-stone-50/80 dark:bg-stone-800/80 border border-stone-200/80 dark:border-stone-700/80 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between border-b border-stone-200/60 dark:border-stone-700/60 pb-2">
                        <div className="flex items-center gap-2">
                          <Laptop className="h-4 w-4 text-pink-600 dark:text-pink-400 shrink-0" />
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                            {prefLanguage === "tagalog" ? "Mga Naka-login na Device (Active Sessions)" : "Active Device Sessions"}
                          </span>
                        </div>
                        <span className="text-[10px] text-stone-500 dark:text-stone-400 font-medium">
                          {activeSessions.length} {prefLanguage === "tagalog" ? "Device" : "Device(s)"}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {activeSessions.map((session) => (
                          <div key={session.id} className="p-2.5 bg-white dark:bg-stone-900 border border-stone-200/70 dark:border-stone-700/70 rounded-xl flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-start gap-2.5 min-w-0">
                              {session.device.includes("Mobile") || session.device.includes("iPhone") ? (
                                <Smartphone className="h-4 w-4 text-pink-600 dark:text-pink-400 shrink-0 mt-0.5" />
                              ) : (
                                <Laptop className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              )}
                              <div className="min-w-0">
                                <span className="font-bold text-stone-800 dark:text-stone-100 text-[11px] block truncate">{session.device}</span>
                                <span className="text-[10px] text-stone-500 dark:text-stone-400 block truncate">{session.location} ({session.ip})</span>
                              </div>
                            </div>

                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${session.current ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300" : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300"
                              }`}>
                              {session.current
                                ? (prefLanguage === "tagalog" ? "Kasalukuyan 🟢" : "Active Now 🟢")
                                : session.time}
                            </span>
                          </div>
                        ))}
                      </div>

                      {activeSessions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const filtered = activeSessions.filter(s => s.current);
                            setActiveSessions(filtered);
                            localStorage.setItem("casafinder_active_sessions", JSON.stringify(filtered));
                            setSecurityMsg(
                              prefLanguage === "tagalog"
                                ? "Na-logout na ang lahat ng ibang mga lumang device!"
                                : "Successfully logged out all other device sessions!"
                            );
                          }}
                          className="w-full mt-1 py-2 px-3 bg-stone-100 dark:bg-stone-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-300 hover:border-rose-200 dark:hover:border-rose-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>
                            {prefLanguage === "tagalog" ? "I-logout sa Lahat ng Ibang Device" : "Log Out All Other Devices"}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Danger Zone — Delete Account */}
                    <div className="p-3.5 bg-red-50/80 dark:bg-red-950/30 border border-red-200/80 dark:border-red-800/60 rounded-2xl space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base">⚠️</span>
                        <div>
                          <p className="text-xs font-bold text-red-700 dark:text-red-300">
                            {prefLanguage === "tagalog" ? "Danger Zone — Burahin ang Account" : "Danger Zone — Delete Account"}
                          </p>
                          <p className="text-[10px] text-red-500 dark:text-red-400 leading-tight mt-0.5">
                            {prefLanguage === "tagalog"
                              ? "Permanenteng matatanggal ang iyong account. Hindi ito mababawi."
                              : "Permanently deletes your account. This cannot be undone."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          showNotif({
                            type: "error",
                            title: prefLanguage === "tagalog" ? "⚠️ Burahin ang Account?" : "⚠️ Delete Account?",
                            message: prefLanguage === "tagalog"
                              ? "Permanenteng matatanggal ang iyong account. Hindi ito mababawi."
                              : "This will permanently delete your account. This cannot be undone.",
                            confirmLabel: prefLanguage === "tagalog" ? "Oo, Burahin" : "Yes, Delete",
                            cancelLabel: prefLanguage === "tagalog" ? "Huwag" : "Cancel",
                            onConfirm: () => {
                              const username = userSession?.username;
                              if (!username) return;
                              setRegisteredUsers(prev => prev.filter(u => u.username !== username));
                              // Delete from Supabase
                              deleteUser(username).catch(console.error);
                              setUserSession(null);
                              localStorage.removeItem("casafinder_user_session");
                              localStorage.removeItem("casafinder_active_sessions");
                            },
                          });
                        }}
                        className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        🗑️ {prefLanguage === "tagalog" ? "Burahin ang Aking Account" : "Delete My Account"}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: Preferences */}
                {profileTab === "notifications" && (
                  <div className="space-y-4">
                    {/* Compact Field Options: Language & Theme */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50/80 dark:bg-stone-800/80 p-3.5 rounded-2xl border border-stone-200/80 dark:border-stone-700/80">
                      {/* Language Field Option */}
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-100">
                          <Globe className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400 shrink-0" />
                          <span>{t("prefLanguageLabel")}</span>
                        </label>
                        <select
                          value={prefLanguage}
                          onChange={(e) => setPrefLanguage(e.target.value as "tagalog" | "english")}
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-xs rounded-xl px-3 py-2 font-medium focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none cursor-pointer shadow-2xs"
                        >
                          <option value="english" className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">🇺🇸 English</option>
                          <option value="tagalog" className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">🇵🇭 Tagalog (Filipino)</option>
                        </select>
                      </div>

                      {/* Theme Field Option */}
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-100">
                          {prefTheme === "dark" ? (
                            <Moon className="h-3.5 w-3.5 text-pink-500 dark:text-pink-400 shrink-0" />
                          ) : (
                            <Sun className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          )}
                          <span>{t("prefThemeLabel")}</span>
                        </label>
                        <select
                          value={prefTheme}
                          onChange={(e) => setPrefTheme(e.target.value as "light" | "dark")}
                          className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 text-xs rounded-xl px-3 py-2 font-medium focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none cursor-pointer shadow-2xs"
                        >
                          <option value="light" className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">☀️ Light Mode</option>
                          <option value="dark" className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">🌙 Dark Mode</option>
                        </select>
                      </div>
                    </div>

                    {/* Alerts & Other Preferences */}
                    <div className="space-y-2.5 pt-1">
                      <div className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                        <Bell className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{prefLanguage === "tagalog" ? "Mga Setting ng Notipikasyon at Mapa" : "Notification & Map Preferences"}</span>
                      </div>

                      {userSession.role !== "guest" && (
                      <label className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700/80 rounded-2xl cursor-pointer hover:bg-stone-100/80 dark:hover:bg-stone-800 transition-colors">
                        <div className="flex items-center gap-3">
                          <Mail className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                          <div>
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-100 block">{prefLanguage === "tagalog" ? "Notipikasyon sa Email" : "Email Alerts"}</span>
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-light">{prefLanguage === "tagalog" ? "Makatanggap ng email updates sa mga bagong boarding house." : "Receive email updates about new boarding houses."}</span>
                          </div>
                        </div>
                        <input type="checkbox" checked={prefEmailNotifications} onChange={(e) => setPrefEmailNotifications(e.target.checked)} className="h-4 w-4 accent-pink-600 rounded cursor-pointer" />
                      </label>
                      )}

                      {userSession.role !== "guest" && (
                      <label className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700/80 rounded-2xl cursor-pointer hover:bg-stone-100/80 dark:hover:bg-stone-800 transition-colors">
                        <div className="flex items-center gap-3">
                          <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <div>
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-100 block">{prefLanguage === "tagalog" ? "Notipikasyon sa SMS / CP" : "SMS Notification Alerts"}</span>
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-light">{prefLanguage === "tagalog" ? "Makatanggap ng text alert sa iyong cell phone number." : "Receive text alerts on your mobile phone number."}</span>
                          </div>
                        </div>
                        <input type="checkbox" checked={prefSmsAlerts} onChange={(e) => setPrefSmsAlerts(e.target.checked)} className="h-4 w-4 accent-pink-600 rounded cursor-pointer" />
                      </label>
                      )}

                      <label className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700/80 rounded-2xl cursor-pointer hover:bg-stone-100/80 dark:hover:bg-stone-800 transition-colors">
                        <div className="flex items-center gap-3">
                          <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          <div>
                            <span className="text-xs font-bold text-stone-800 dark:text-stone-100 block">{prefLanguage === "tagalog" ? "Awtomatikong Ipakita ang Hangganan ng Mapa" : "Auto-Highlight Map Boundaries"}</span>
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-light">{prefLanguage === "tagalog" ? "Awtomatikong ipakita ang outline ng barangay sa mapa." : "Automatically display barangay boundary outlines."}</span>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={prefAutoShowMap}
                          onChange={(e) => setPrefAutoShowMap(e.target.checked)}
                          className="h-4 w-4 accent-pink-600 rounded cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* Modal Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
                  <div className={`flex items-center gap-3`}>
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    {t("close")}
                  </button>
                  {profileTab !== "notifications" && profileTab !== "menu" && (
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className={`px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 hover:from-pink-600 hover:to-blue-700 text-white text-xs font-bold shadow-lg shadow-pink-500/30 transition-all flex items-center gap-1.5 ${isSavingProfile ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer active:scale-95 animate-pulse'}`}
                    >
                      {isSavingProfile ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{prefLanguage === "tagalog" ? "Nag-se-save..." : "Saving..."}</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          <span>
                            {profileTab === "settings"
                              ? (prefLanguage === "tagalog" ? "💾 I-save ang Security" : "💾 Save Security & Password")
                              : (prefLanguage === "tagalog" ? "💾 I-SAVE ANG PROFILE" : "💾 SAVE PROFILE")}
                          </span>
                        </>
                      )}
                    </button>
                  )}
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>

    {/* Global notification modal */}
    <AppNotification notif={activeNotif} onClose={() => setActiveNotif(null)} />

    {/* Nav Info Modals */}
    <NavInfoModal
      section={navInfoSection}
      onClose={() => setNavInfoSection(null)}
      prefLanguage={prefLanguage}
      userRole={userSession?.role as any}
    />
    </>
  );
}


