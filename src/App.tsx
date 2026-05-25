/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { UserAccount, StreamingMovie, RecruiterMessage, TransactionRecord } from "./types";
import StreamingTab from "./components/StreamingTab";
import TalentsTab from "./components/TalentsTab";
import FundingTab from "./components/FundingTab";
import TicketingTab from "./components/TicketingTab";
import AiTab from "./components/AiTab";
import LegalTab from "./components/LegalTab";
import ProfileTab from "./components/ProfileTab";
import ForumTab from "./components/ForumTab";
import PaymentPopup from "./components/PaymentPopup";
import { motion, AnimatePresence } from "motion/react";
import { 
  Film, Users, Coins, Ticket, Scale, Bot, User, Sparkles, 
  Menu, X, ShieldCheck, Heart, AlertCircle, Eye, LogOut, Lock, LogIn, ArrowRight
} from "lucide-react";
const brandLogo = "/src/assets/images/cineci_logo_1779721525021.png";

type ActiveTabOption = "streaming" | "talents" | "funding" | "ticketing" | "forum" | "ai" | "legal" | "profile";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true); // start logged in but fully togglable
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [loginName, setLoginName] = useState<string>("");
  const [loginRole, setLoginRole] = useState<"spectateur" | "professionnel">("spectateur");
  const [authError, setAuthError] = useState<string>("");
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ActiveTabOption>("streaming");
  const [isPremiumUser, setIsPremiumUser] = useState<boolean>(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [autoplayMovieId, setAutoplayMovieId] = useState<string | null>(null);
  const [preSelectedEventId, setPreSelectedEventId] = useState<string | null>(null);

  const handleGoToTicketing = (eventId: string) => {
    setPreSelectedEventId(eventId);
    setActiveTab("ticketing");
    triggerToast("Ouverture de la billetterie en salle... 🍿", "info");
  };

  // Unified Mobile Money & Card Payment States
  const [paymentState, setPaymentState] = useState<{
    isOpen: boolean;
    amount: number;
    title: string;
    type: "streaming" | "funding" | "ticketing";
    onSuccessCallback: () => void;
  }>({
    isOpen: false,
    amount: 0,
    title: "",
    type: "streaming",
    onSuccessCallback: () => {}
  });

  const triggerPayment = (
    amount: number, 
    title: string, 
    type: "streaming" | "funding" | "ticketing", 
    onSuccessCallback: () => void
  ) => {
    setPaymentState({
      isOpen: true,
      amount,
      title,
      type,
      onSuccessCallback
    });
  };

  // Synchronise URL search params on mount to enable deep-linking (e.g. sharing discussion posts)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get("tab");
    if (tabParam && ["streaming", "talents", "funding", "ticketing", "forum", "ai", "legal", "profile"].includes(tabParam)) {
      setActiveTab(tabParam as ActiveTabOption);
    }
  }, []);

  // Global user logged account state (Prefilled as Active VIP Spectator with tickets, investments and transactions)
  const [userAccount, setUserAccount] = useState<UserAccount>({
    type: "spectateur",
    name: "Amandine Koffi",
    email: "amandine.koffi@cineci.ci",
    avatar: "A",
    bookedTickets: [
      {
        eventId: "e1",
        seat: "C12",
        qrCode: "CINÉCI-e1-C12-84931",
        dateBooked: "22/05/2026"
      },
      {
        eventId: "e3",
        seat: "G4",
        qrCode: "CINÉCI-e3-G4-92736",
        dateBooked: "23/05/2026"
      }
    ],
    investments: [
      {
        projectId: "p1",
        amount: 25000,
        dateInvested: "20/05/2026"
      },
      {
        projectId: "p2",
        amount: 150000,
        dateInvested: "21/05/2026"
      }
    ],
    createdProjects: [],
    messages: [],
    watchlist: ["m3", "m4", "m5"],
    watchHistory: ["m1", "m2", "m3"],
    transactions: [
      {
        id: "TX-94812",
        type: "funding",
        title: "Contribution Projet : 'Les Larmes du Djassa'",
        amount: 25000,
        date: "20/05/2026",
        status: "reussi",
        gateway: "Orange Money"
      },
      {
        id: "TX-73124",
        type: "funding",
        title: "Contribution Projet : 'Moussa, le chauffeur d'Abidjan'",
        amount: 150000,
        date: "21/05/2026",
        status: "reussi",
        gateway: "MTN Mobile Money"
      },
      {
        id: "TX-38411",
        type: "ticketing",
        title: "Billet : 'Les Coups de la Vie' (Siège C12)",
        amount: 10000,
        date: "22/05/2026",
        status: "reussi",
        gateway: "Wave"
      },
      {
        id: "TX-12944",
        type: "streaming",
        title: "Abonnement Club Adhérent Premium CinéCI",
        amount: 5000,
        date: "23/05/2026",
        status: "reussi",
        gateway: "Wave"
      }
    ]
  });

  // Global notification banner alerts
  const [notification, setNotification] = useState<{ text: string; type: "success" | "info" } | null>(null);

  const triggerToast = (text: string, type: "success" | "info" = "success") => {
    setNotification({ text, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // State handlers to bubble up modifications from subcomponents
  const handleInvestInProject = (projectId: string, amount: number) => {
    const newInvestment = {
      projectId,
      amount,
      dateInvested: new Date().toLocaleDateString("fr-FR")
    };
    setUserAccount(prev => ({
      ...prev,
      investments: [newInvestment, ...prev.investments]
    }));
    triggerToast(`Soutien de ${amount.toLocaleString()} FCFA bien enregistré !`, "success");
  };

  const handleBookTicket = (eventId: string, seat: string, qrCode: string) => {
    const newTicket = {
      eventId,
      seat,
      qrCode,
      dateBooked: new Date().toLocaleDateString("fr-FR")
    };
    setUserAccount(prev => ({
      ...prev,
      bookedTickets: [newTicket, ...prev.bookedTickets]
    }));
    triggerToast(`Billet réservé pour le siège ${seat} ! Retrouvez le QR Code sur votre profil.`, "success");
  };

  const handleSendMessageToTalent = (msg: RecruiterMessage) => {
    setUserAccount(prev => ({
      ...prev,
      messages: [msg, ...prev.messages]
    }));
    triggerToast(`Proposition de recrutement bien transmise.`, "success");
  };

  const handleToggleUserType = (newType: "spectateur" | "professionnel") => {
    setUserAccount(prev => ({
      ...prev,
      type: newType
    }));
    triggerToast(`Vous êtes maintenant connecté en tant que ${newType === "spectateur" ? "Spectateur Actif 🔴" : "Cinéaste Professionnel"}`, "info");
  };

  const handleUpdateUserDetails = (name: string, email: string, avatar?: string) => {
    setUserAccount(prev => ({
      ...prev,
      name,
      email,
      ...(avatar ? { avatar } : {})
    }));
    triggerToast("Données personnelles mises à jour.", "info");
  };

  const handleToggleWatchlist = (movieId: string) => {
    setUserAccount(prev => {
      const current = prev.watchlist || [];
      const exists = current.includes(movieId);
      const updated = exists 
        ? current.filter(id => id !== movieId)
        : [...current, movieId];
      
      triggerToast(
        exists 
          ? "Retiré de vos favoris ✔" 
          : "Ajouté à vos favoris ✔",
        "success"
      );
      
      return {
        ...prev,
        watchlist: updated
      };
    });
  };

  const handleMovieWatch = (movie: StreamingMovie) => {
    setUserAccount(prev => {
      const current = prev.watchHistory || [];
      if (current.includes(movie.id)) return prev;
      return {
        ...prev,
        watchHistory: [movie.id, ...current]
      };
    });
  };

  const handleQuickPlayMovie = (movie: StreamingMovie) => {
    setAutoplayMovieId(movie.id);
    setActiveTab("streaming");
    triggerToast(`Lancement de : ${movie.title} 🎬`, "info");
  };

  const handleLaunchUpgrade = () => {
    setIsPremiumUser(true);
    setShowUpgradeModal(false);
    triggerToast("Félicitations, vous êtes membre Premium CinéCI Club ! 🎟️", "success");
  };

  // Quick action from legal articles to question chatbot
  const handleRequestLegalQuestionInChat = (promptToSend: string) => {
    setActiveTab("ai");
    triggerToast("Question transférée à l'analyste IA !", "info");
    // Handled natively by custom mount query in AiTab using state transmission or hooks inside DOM,
    // to keep states perfectly synced we will execute it inside AiTab.
  };

  return (
    <div className="bg-[#080808] text-[#f5f5f5] min-h-screen flex flex-col font-sans selection:bg-amber-500 selection:text-black">
      
      {/* Toast alert indicator */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-60 px-5 py-3 rounded-none bg-[#0c0c0c] text-amber-500 border border-white/15 text-xs font-mono tracking-widest uppercase flex items-center gap-2.5 shadow-2xl"
          >
            <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global premium update banner */}
      {!isPremiumUser && (
        <div className="bg-amber-500 text-black px-4 py-2 text-xs font-mono font-bold tracking-widest-editorial text-center uppercase flex items-center justify-center gap-2 shadow border-b border-white/10" id="top-upgrade-strip">
          <Sparkles className="w-4 h-4 text-black animate-pulse" />
          <span>Soutenez le cinéma ivoirien : Débloquez l'accès premium illimité aux longs-métrages.</span>
          <button 
            onClick={() => setShowUpgradeModal(true)}
            id="strip-upgrade-btn"
            className="underline ml-1 text-black hover:text-white font-black transition-colors cursor-pointer"
          >
            Adhérer au Club
          </button>
        </div>
      )}

      {/* Header bar and navigation */}
      <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur border-b border-white/10" id="global-header">
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-20 flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { if (isLoggedIn) setActiveTab("streaming"); }}>
              <img 
                src={brandLogo} 
                alt="CINÉCI Logo" 
                className="h-10 w-auto object-contain border border-white/5 bg-[#050505] p-0.5 rounded transition-transform group-hover:scale-105" 
                referrerPolicy="no-referrer"
              />
              <span className="text-xl font-black tracking-widest text-amber-500 group-hover:text-amber-400 transition-colors uppercase font-mono">
                CINÉCI
              </span>
            </div>

            {/* Desktop Tab Navigation (only visible when logged in) */}
            {isLoggedIn && (
              <nav className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-widest-editorial font-bold" id="desktop-nav">
                <button
                  onClick={() => setActiveTab("streaming")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "streaming" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Cinéma & Séries
                </button>
                <button
                  onClick={() => setActiveTab("talents")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "talents" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Talents Pro
                </button>
                <button
                  onClick={() => setActiveTab("funding")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "funding" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Financement
                </button>
                <button
                  onClick={() => setActiveTab("ticketing")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "ticketing" ? "border-sky-500 text-white font-bold" : "border-transparent text-white/40 hover:border-sky-500/30"}`}
                >
                  Billetterie
                </button>
                <button
                  onClick={() => setActiveTab("forum")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "forum" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Forum
                </button>
                <button
                  onClick={() => setActiveTab("ai")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "ai" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Statistiques & IA
                </button>
                <button
                  onClick={() => setActiveTab("legal")}
                  className={`pb-1 transition-all border-b-2 hover:text-white ${activeTab === "legal" ? "border-amber-500 text-white font-bold" : "border-transparent text-white/40 hover:border-amber-500/30"}`}
                >
                  Code Juridique
                </button>
              </nav>
            )}

            {!isLoggedIn && (
              <span className="hidden md:inline font-mono text-[10px] uppercase text-zinc-500 tracking-widest">
                Portail National de la Diffusion et du Mécénat Éburnéen
              </span>
            )}
          </div>

          {/* User profile bubble launcher or login indicator */}
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab("profile")}
                  id="profile-launcher-btn"
                  className={`flex items-center gap-2 p-2 px-4 rounded-none border transition-all text-xs uppercase tracking-widest font-bold ${
                    activeTab === "profile" 
                      ? "border-amber-500 bg-amber-500/5 text-amber-500" 
                      : "border-white/10 hover:border-white/30 text-white/80"
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-white/10 border border-white/5 text-amber-500 text-xs font-bold uppercase flex items-center justify-center font-mono overflow-hidden shrink-0">
                    {userAccount.avatar && (userAccount.avatar.startsWith("http") || userAccount.avatar.startsWith("data:")) ? (
                      <img src={userAccount.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      userAccount.avatar || userAccount.name.charAt(0)
                    )}
                  </div>
                  <span className="hidden sm:inline font-mono text-[10.5px]">Mon Compte</span>
                </button>

                {/* Real interactive Logout button */}
                <button
                  onClick={() => {
                    setIsLoggedIn(false);
                    triggerToast("Vous avez été déconnecté de CinéCI.", "info");
                  }}
                  id="auth-logout-btn"
                  title="Se déconnecter de votre compte"
                  className="flex items-center justify-center gap-2 p-2 border border-white/10 hover:border-red-500/40 hover:bg-red-950/20 text-white/50 hover:text-red-400 text-xs font-mono uppercase transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline text-[9px] uppercase tracking-wider">Sortie</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setIsRegisterMode(false);
                  setAuthError("");
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-xs font-mono font-black uppercase rounded shadow-lg transition-transform hover:scale-102"
              >
                Portail Privé
              </button>
            )}

            {/* Mobile menu trigger (only visible when logged in) */}
            {isLoggedIn && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 border border-white/10 hover:bg-white/5 text-white/40 hover:text-white lg:hidden"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}
          </div>

        </div>
      </header>

      {/* Mobile drawer links of tab selection */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-b border-white/10 bg-[#0c0c0c] px-6 py-6 space-y-2.5 font-mono text-xs uppercase tracking-widest flex flex-col text-left"
            id="mobile-drawer"
          >
            {[
              { label: "Cinéma / Séries", val: "streaming" },
              { label: "Talents Pro", val: "talents" },
              { label: "Financement", val: "funding" },
              { label: "Billetterie", val: "ticketing" },
              { label: "Forum Communautaire", val: "forum" },
              { label: "Statistiques & IA", val: "ai" },
              { label: "Code Juridique", val: "legal" },
              { label: "Mon Profil", val: "profile" }
            ].map((link, i) => (
              <button
                key={i}
                onClick={() => {
                  setActiveTab(link.val as ActiveTabOption);
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 text-left transition-colors ${
                  activeTab === link.val 
                    ? link.val === "ticketing" 
                      ? "text-sky-400 font-bold border-l-2 border-sky-500 pl-4 bg-sky-950/10"
                      : "text-amber-500 font-bold border-l-2 border-amber-500 pl-4 bg-white/5"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary tab content routing */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-8 py-10" id="primary-app-container">
        <AnimatePresence mode="wait">
          {isLoggedIn ? (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === "streaming" && (
                <StreamingTab 
                  isPremiumUser={isPremiumUser} 
                  onUpgradePrompt={() => setShowUpgradeModal(true)} 
                  userType={userAccount.type}
                  onToggleUserType={handleToggleUserType}
                  watchlist={userAccount.watchlist || []}
                  onToggleWatchlist={handleToggleWatchlist}
                  onMovieWatch={handleMovieWatch}
                  autoplayMovieId={autoplayMovieId}
                  onClearAutoplay={() => setAutoplayMovieId(null)}
                  onGoToTicketing={handleGoToTicketing}
                  onTriggerPayment={triggerPayment}
                />
              )}
              {activeTab === "talents" && (
                <TalentsTab onSendMessage={handleSendMessageToTalent} />
              )}
              {activeTab === "funding" && (
                <FundingTab 
                  onInvest={handleInvestInProject} 
                  onTriggerPayment={triggerPayment}
                />
              )}
              {activeTab === "ticketing" && (
                <TicketingTab 
                  onBookTicket={handleBookTicket} 
                  onTriggerPayment={triggerPayment}
                  preSelectedEventId={preSelectedEventId}
                />
              )}
              {activeTab === "forum" && (
                <ForumTab 
                  userAccount={userAccount} 
                  triggerToast={triggerToast} 
                />
              )}
              {activeTab === "ai" && (
                <AiTab />
              )}
              {activeTab === "legal" && (
                <LegalTab onAskAboutArticle={handleRequestLegalQuestionInChat} />
              )}
              {activeTab === "profile" && (
                <ProfileTab 
                  userAccount={userAccount} 
                  onToggleUserType={handleToggleUserType} 
                  onUpdateUserDetails={handleUpdateUserDetails} 
                  onQuickPlayMovie={handleQuickPlayMovie}
                  isPremiumUser={isPremiumUser}
                  onUpgradePrompt={() => setShowUpgradeModal(true)}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="auth-gateway"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45 }}
              className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start my-8"
              id="cinematic-auth-gateway"
            >
              {/* Left branding information side */}
              <div className="md:col-span-5 space-y-6 text-left">
                <div className="flex items-center gap-3">
                  <img 
                    src={brandLogo} 
                    alt="CINÉCI Logo Big" 
                    className="w-14 h-14 object-contain bg-black border border-zinc-850 p-1.5 rounded-lg" 
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h2 className="text-xl font-black text-amber-500 font-mono tracking-wider">CINÉCI</h2>
                    <span className="text-[9px] font-mono tracking-widest text-[#888] uppercase block">Docks du 7e Art</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-serif italic text-white/90 leading-tight">
                    Soutenez le rayonnement culturel de la Côte d'Ivoire
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-sans font-light leading-relaxed">
                    Connectez-vous à votre espace personnel pour suivre vos mémos maires, réserver vos accès aux séances de e-Cinema Direct synchronisées avec la salle physique d'Abidjan, et soutenir de jeunes créateurs.
                  </p>
                </div>

                {/* Info badging credentials */}
                <div className="p-3 bg-zinc-950/80 border border-zinc-900 rounded-lg text-[10px] space-y-2">
                  <div className="flex gap-2 text-zinc-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Agrément FONSIC N° 2026-REG-742</span>
                  </div>
                  <div className="flex gap-2 text-zinc-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Synchronisation BURIDA sécurisée</span>
                  </div>
                </div>
              </div>

              {/* Right Login / Custom Registration credentials Box */}
              <div className="md:col-span-7 bg-[#0b0b0b] border border-zinc-850 p-6 md:p-8 rounded-xl space-y-6 shadow-2xl relative">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono tracking-widest text-amber-550 uppercase font-black">
                    {isRegisterMode ? "Habilitation d'identité" : "Accès Sécurisé Adhérents"}
                  </span>
                  <h4 className="text-lg font-bold text-white uppercase tracking-tight">
                    {isRegisterMode ? "S'enregistrer sur CinéCI" : "Se connecter pour explorer"}
                  </h4>
                </div>

                {authError && (
                  <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-400 text-xs font-mono flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 animate-ping" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* Login forms fields inputs */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (isRegisterMode) {
                      if (!loginName.trim() || !loginEmail.trim() || !loginPassword.trim()) {
                        setAuthError("Veuillez remplir tous les champs requis.");
                        return;
                      }
                      setUserAccount({
                        type: loginRole,
                        name: loginName.trim(),
                        email: loginEmail.trim(),
                        avatar: loginName.charAt(0).toUpperCase(),
                        bookedTickets: [],
                        investments: [],
                        createdProjects: [],
                        messages: [],
                        watchlist: [],
                        watchHistory: [],
                        transactions: []
                      });
                      setIsLoggedIn(true);
                      triggerToast(`Bienvenue sur CinéCI, ${loginName} ! 🎉`, "success");
                    } else {
                      if (!loginEmail.trim() || !loginPassword.trim()) {
                        setAuthError("Email et mot de passe requis.");
                        return;
                      }
                      // Easy credentials checking
                      if (loginEmail === "amandine.koffi@cineci.ci") {
                        setUserAccount({
                          type: "spectateur",
                          name: "Amandine Koffi",
                          email: "amandine.koffi@cineci.ci",
                          avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
                          bookedTickets: [
                            { eventId: "e1", seat: "C12", qrCode: "CINÉCI-e1-C12-84931", dateBooked: "22/05/2026" },
                            { eventId: "e3", seat: "G4", qrCode: "CINÉCI-e3-G4-92736", dateBooked: "23/05/2026" }
                          ],
                          investments: [
                            { projectId: "p1", amount: 25000, dateInvested: "20/05/2026" },
                            { projectId: "p2", amount: 150000, dateInvested: "21/05/2026" }
                          ],
                          createdProjects: [],
                          messages: [],
                          watchlist: ["m3", "m4", "m5"],
                          watchHistory: ["m1", "m2", "m3"],
                          transactions: [
                            { id: "TX-94812", type: "funding", title: "Contribution Projet : 'Les Larmes du Djassa'", amount: 25000, date: "20/05/2026", status: "reussi", gateway: "Orange Money" },
                            { id: "TX-73124", type: "funding", title: "Contribution Projet : 'Moussa, le chauffeur d'Abidjan'", amount: 150000, date: "21/05/2026", status: "reussi", gateway: "MTN Mobile Money" }
                          ]
                        });
                      } else {
                        // Dynamically create or fallback logged-in account
                        setUserAccount(prev => ({
                          ...prev,
                          name: loginEmail.split("@")[0].toUpperCase(),
                          email: loginEmail,
                          avatar: loginEmail.charAt(0).toUpperCase()
                        }));
                      }
                      setIsLoggedIn(true);
                      triggerToast("Connexion réussie.", "success");
                    }
                  }}
                  className="space-y-4"
                  id="auth-credentials-form-submit"
                >
                  {isRegisterMode && (
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Nom Complet</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Christian Gnakouri"
                        value={loginName}
                        onChange={(e) => { setLoginName(e.target.value); setAuthError(""); }}
                        className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-850 text-white rounded text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                      />
                    </div>
                  )}

                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Adresse Email</label>
                    <input 
                      type="email" 
                      required
                      placeholder="votre.nom@compte.ci"
                      value={loginEmail}
                      onChange={(e) => { setLoginEmail(e.target.value); setAuthError(""); }}
                      className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-850 text-white rounded text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Code Secret / Mot de Passe</label>
                    <input 
                      type="password" 
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => { setLoginPassword(e.target.value); setAuthError(""); }}
                      className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-850 text-white rounded text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
                    />
                  </div>

                  {isRegisterMode && (
                    <div className="space-y-2 text-left bg-zinc-950 p-3 rounded border border-zinc-900">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block font-bold">Catégorie Juridique de Compte :</label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => setLoginRole("spectateur")}
                          className={`py-1.5 px-3 rounded text-[10px] font-mono font-bold transition-all border ${
                            loginRole === "spectateur" 
                              ? "bg-amber-500 text-black border-amber-500 font-black" 
                              : "bg-transparent text-zinc-500 border-zinc-850 hover:text-white"
                          }`}
                        >
                          Spectateur Actif 🔴
                        </button>
                        <button
                          type="button"
                          onClick={() => setLoginRole("professionnel")}
                          className={`py-1.5 px-3 rounded text-[10px] font-mono font-bold transition-all border ${
                            loginRole === "professionnel" 
                              ? "bg-sky-500 text-white border-sky-500 font-black" 
                              : "bg-transparent text-zinc-500 border-zinc-850 hover:text-white"
                          }`}
                        >
                          Cinéaste Pro 🎥
                        </button>
                      </div>
                      <p className="text-[9px]/relaxed text-zinc-500 mt-1 font-sans italic">
                        * Le statut de Cinéaste professionnel débloque l'historique d'écriture et la feuille de mouchards techniques.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 font-mono text-black text-xs font-black uppercase rounded shadow-md tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
                  >
                    <LogIn className="w-4 h-4 text-black" />
                    {isRegisterMode ? "Créer l'Identité" : "Authentifier la session"}
                  </button>
                </form>

                {/* Subtext toggle block */}
                <div className="text-center pt-2 border-t border-zinc-900/60">
                  <button
                    onClick={() => {
                      setIsRegisterMode(!isRegisterMode);
                      setAuthError("");
                    }}
                    className="text-[10.5px] font-mono text-zinc-400 hover:text-amber-500 transition-colors uppercase font-bold"
                  >
                    {isRegisterMode ? "← Déjà Inscrit ? Se connecter" : "Nouveau Adhérent ? Créer un profil →"}
                  </button>
                </div>

                {/* Micro Demo Accounts Profiles Quick Connections Selection panel */}
                <div className="pt-4 border-t border-zinc-900/80 space-y-3" id="quick-demo-logins-panel">
                  <span className="text-[9px] font-mono uppercase text-zinc-500 tracking-wider block font-bold text-left">
                    🔑 ACCÈS RAPIDE - COMPTES DE DÉMONSTRATION :
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Quick Access Spectator profile button */}
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail("amandine.koffi@cineci.ci");
                        setLoginPassword("amandine123");
                        setIsRegisterMode(false);
                        setAuthError("");
                        setUserAccount({
                          type: "spectateur",
                          name: "Amandine Koffi",
                          email: "amandine.koffi@cineci.ci",
                          avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
                          bookedTickets: [
                            { eventId: "e1", seat: "C12", qrCode: "CINÉCI-e1-C12-84931", dateBooked: "22/05/2026" },
                            { eventId: "e3", seat: "G4", qrCode: "CINÉCI-e3-G4-92736", dateBooked: "23/05/2026" }
                          ],
                          investments: [
                            { projectId: "p1", amount: 25000, dateInvested: "20/05/2026" },
                            { projectId: "p2", amount: 150000, dateInvested: "21/05/2026" }
                          ],
                          createdProjects: [],
                          messages: [],
                          watchlist: ["m3", "m4", "m5"],
                          watchHistory: ["m1", "m2", "m3"],
                          transactions: [
                            { id: "TX-94812", type: "funding", title: "Contribution Projet : 'Les Larmes du Djassa'", amount: 25000, date: "20/05/2026", status: "reussi", gateway: "Orange Money" },
                            { id: "TX-73124", type: "funding", title: "Contribution Projet : 'Moussa, le chauffeur d'Abidjan'", amount: 150000, date: "21/05/2026", status: "reussi", gateway: "MTN Mobile Money" }
                          ]
                        });
                        setIsLoggedIn(true);
                        triggerToast("Connecté comme Amandine (Spectatrice Active) !", "success");
                      }}
                      className="p-2.5 bg-[#050505] hover:bg-zinc-950 border border-zinc-900 hover:border-amber-500/30 rounded text-left transition-all cursor-pointer flex gap-2 items-center"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-805 shrink-0 bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs">
                        AK
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-white uppercase truncate">Amandine Koffi</div>
                        <div className="text-[8px] font-mono text-amber-500 truncate">Spectatrice Active 🔴</div>
                      </div>
                    </button>

                    {/* Quick Access Filmmaker profile button */}
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail("kouassi.brou@cineci.ci");
                        setLoginPassword("kouassi123");
                        setIsRegisterMode(false);
                        setAuthError("");
                        setUserAccount({
                          type: "professionnel",
                          name: "Kouassi Brou",
                          email: "kouassi.brou@cineci.ci",
                          avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
                          bookedTickets: [],
                          investments: [],
                          createdProjects: [
                            {
                              id: "cp_1",
                              title: "Soleil Noir à Yamoussoukro",
                              genre: "Drame Politique / Thriller Noir",
                              synopsis: "Dans les coulisses de la basilique, un mystérieux inspecteur déterre des secrets du burlesque culturel.",
                              budget: 12000000,
                              fundingGoal: 8000000,
                              raisedAmount: 3200000,
                              status: "validé",
                              period: "2026",
                              directorAddress: "Yamoussoukro"
                            }
                          ],
                          messages: [
                            {
                              id: "m_1",
                              recruiterName: "Patrice Yao (Producteur)",
                              recruiterEmail: "patrice.yao@eburnee-films.com",
                              category: "mécénat-direct",
                              offerText: "Bonjour Kouassi. Votre scénario 'Soleil Noir' nous plaît énormément. Nous souhaitons formuler une co-production !",
                              dateSent: "24/05/2026"
                            }
                          ],
                          watchlist: ["m1", "m2"],
                          watchHistory: ["m4", "m5"],
                          transactions: []
                        });
                        setIsLoggedIn(true);
                        setActiveTab("profile"); // switch to profile to show the professional portfolio is unlocked
                        triggerToast("Connecté comme Kouassi (Cinéaste Professionnel) !", "success");
                      }}
                      className="p-2.5 bg-[#050505] hover:bg-zinc-950 border border-zinc-900 hover:border-sky-500/30 rounded text-left transition-all cursor-pointer flex gap-2 items-center"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-805 shrink-0 bg-sky-500/10 text-sky-500 flex items-center justify-center font-bold text-xs">
                        KB
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-white uppercase truncate">Kouassi Brou</div>
                        <div className="text-[8px] font-mono text-sky-400 truncate">Cinéaste Pro 🎥</div>
                      </div>
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="border-t border-white/10 bg-[#0c0c0c] py-10 text-center text-[10px] text-white/40 tracking-widest-editorial uppercase" id="global-footer">
        <div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-left md:text-center border-b border-white/5 pb-2 md:pb-0 md:border-b-0">
            © 2026 CinéCI, Ministère de la Culture et de la Francophonie de Côte d'Ivoire. Tous droits réservés.
          </div>
          <div className="flex flex-col items-center md:items-end gap-2 font-mono">
            <div className="flex gap-6 items-center">
              <span className="hover:text-amber-500 cursor-pointer transition-colors text-[9px]">BURIDA</span>
              <span>•</span>
              <span className="hover:text-amber-500 cursor-pointer transition-colors text-[9px]">Côte d'Ivoire Cinema</span>
              <span>•</span>
              <span className="hover:text-amber-500 cursor-pointer transition-colors text-[9px]">FONSIC</span>
            </div>
            <div className="text-[9.5px] text-white/35 font-serif normal-case italic mt-1 text-center md:text-right font-light tracking-wide border-t border-dashed border-white/5 pt-1.5 md:pt-0 md:border-t-0">
              N.B. : CinéCI est une plateforme privée nationale destinée à promouvoir la culture en Côte d'Ivoire.
            </div>
          </div>
        </div>
      </footer>

      {/* Upgrade Premium Modal Backdrop */}
      {showUpgradeModal && (
        <div id="upgrade-checkout-modal" className="fixed inset-0 z-55 bg-black/90 flex items-center justify-center p-4">
          <div className="bg-[#0c0c0c] border border-white/15 w-full max-w-sm rounded-none overflow-hidden shadow-2xl relative p-8 space-y-6" id="upgrade-box">
            
            {/* Upper crown */}
            <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-2xl font-serif italic text-white font-light">Devenir Membre Privé</h3>
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">CinéCI Club & Diffusion Pro</p>
            </div>

            {/* Perks lists */}
            <div className="space-y-4 text-[11px] text-white/60 font-mono bg-white/5 p-5 border border-white/10">
              <div className="flex gap-3 items-center">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Streaming illimité de longs-métrages</span>
              </div>
              <div className="flex gap-3 items-center">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Accès exclusif aux coulisses & rushes</span>
              </div>
              <div className="flex gap-3 items-center">
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Remise de 10% sur les pass NISA 2026</span>
              </div>
            </div>

            {/* Pricings */}
            <div className="text-center space-y-2">
              <span className="text-amber-500 font-extrabold text-3xl font-mono">5 000 FCFA <span className="text-xs text-white/40 font-normal">/ mois</span></span>
              <p className="text-[10px] text-white/30 font-mono max-w-[260px] mx-auto leading-relaxed">
                Sans engagement. Les frais mensuels sont reversés aux créateurs ivoiriens.
              </p>
            </div>

            {/* Action trigger checkout buttons */}
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowUpgradeModal(false);
                  triggerPayment(
                    5000,
                    "Adhésion Privée - CinéCI Club Adhérent",
                    "streaming",
                    () => {
                      setIsPremiumUser(true);
                      triggerToast("Félicitations, vous êtes membre Premium CinéCI Club ! 🎟️", "success");
                    }
                  );
                }}
                id="launch-upgrade-btn"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-extrabold uppercase text-xs tracking-widest transition-all cursor-pointer"
              >
                Confirmer l'adhésion
              </button>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="w-full py-3 border border-white/15 text-white/60 hover:text-white uppercase text-[10px] tracking-widest transition-all hover:bg-white/5 cursor-pointer"
              >
                Plus tard
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Embedded Mobile Money & Bank Card Payments Gateway Portal */}
      <PaymentPopup
        isOpen={paymentState.isOpen}
        amount={paymentState.amount}
        title={paymentState.title}
        type={paymentState.type}
        onClose={() => setPaymentState(prev => ({ ...prev, isOpen: false }))}
        onSuccess={(paymentType, transactionId) => {
          setPaymentState(prev => ({ ...prev, isOpen: false }));
          
          // Generate a beautifully structured dynamic transaction log for live list feedback 
          const cleanTxId = transactionId || `TX-${Math.floor(Math.random() * 90000) + 10000}`;
          const newTxLog: TransactionRecord = {
            id: cleanTxId,
            type: paymentState.type,
            title: paymentState.title,
            amount: paymentState.amount,
            date: new Date().toLocaleDateString("fr-FR"),
            status: "reussi",
            gateway: paymentType || "Wave"
          };

          setUserAccount(prev => ({
            ...prev,
            transactions: [newTxLog, ...(prev.transactions || [])]
          }));

          paymentState.onSuccessCallback();
        }}
      />

    </div>
  );
}
