/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserAccount, RecruiterMessage, TicketEvent, CrowdfundProject, StreamingMovie, TransactionRecord } from "../types";
import { initialEvents, initialProjects, initialMovies } from "../data";
import { 
  User, ShieldCheck, Mail, Ticket, Coins, Plus, Settings, 
  MapPin, Radio, Bell, ArrowRight, CheckCircle2, ChevronRight,
  Heart, History, Sparkles, Award, Film, UploadCloud, AlertCircle, Trash, Download,
  CreditCard, Camera
} from "lucide-react";

interface ProfileTabProps {
  userAccount: UserAccount;
  onToggleUserType: (newType: "spectateur" | "professionnel") => void;
  onUpdateUserDetails: (name: string, email: string, avatar?: string) => void;
  // Let the profile tab trigger movie watch or tab navigation if they click a favorite movie
  onQuickPlayMovie?: (movie: StreamingMovie) => void;
  isPremiumUser?: boolean;
  onUpgradePrompt?: () => void;
}

const getBackupCover = (id: string, originalUrl?: string) => {
  switch (id) {
    case "m1": return "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=1000";
    case "m2": return "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=1000";
    case "m3": return "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=1000";
    case "m4": return "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1000";
    case "m5": return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1000";
    default: return originalUrl || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=1000";
  }
};

export default function ProfileTab({ 
  userAccount, 
  onToggleUserType, 
  onUpdateUserDetails,
  onQuickPlayMovie,
  isPremiumUser = false,
  onUpgradePrompt
}: ProfileTabProps) {
  const [profileName, setProfileName] = useState(userAccount.name);
  const [profileEmail, setProfileEmail] = useState(userAccount.email);
  const [isEditing, setIsEditing] = useState(false);
  const [timelineFilter, setTimelineFilter] = useState<"tous" | "ticket" | "fund">("tous");
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");

  const avatarPresets = [
    { title: "Spectatrice 1", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" },
    { title: "Spectateur 2", url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200" },
    { title: "Cinéaste Pro", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" },
    { title: "Réalisateur", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200" },
    { title: "Actrice 🇨🇮", url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200" },
    { title: "Acteur 🇨🇮", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200" }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          onUpdateUserDetails(userAccount.name, userAccount.email, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Artistic Dossier Registration state (prefilled with professional data)
  const [newRole, setNewRole] = useState("Réalisatrice");
  const [yearsExp, setYearsExp] = useState(7);
  const [newBio, setNewBio] = useState("Diplômée de l'INSAAC d'Abidjan, passionnée par le néoréalisme africain. J'explore la dualité entre Abidjan-nord et Abidjan-sud à travers des portraits intimistes et des mélodrames percutants.");
  const [newSkills, setNewSkills] = useState("Réalisation, Direction d'acteurs, Écriture de scénario, Montage");
  const [portfolio1, setPortfolio1] = useState("Les Nuits de Cocody (2024)");
  const [portfolio2, setPortfolio2] = useState("Le Choix d'Amadou (2025)");
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);
  
  // Simulated database persistence for submitted dossier (prefilled pro profile)
  const [hasSubmittedDossier, setHasSubmittedDossier] = useState(true);
  const [savedDossier, setSavedDossier] = useState<any>({
    role: "Réalisatrice",
    bio: "Diplômée de l'INSAAC d'Abidjan, passionnée par le néoréalisme africain. J'explore la dualité entre Abidjan-nord et Abidjan-sud à travers des portraits intimistes et des mélodrames percutants.",
    skills: ["Réalisation", "Direction d'acteurs", "Écriture de scénario", "Montage"],
    years: 7,
    portfolio1: "Les Nuits de Cocody (2024)",
    portfolio2: "Le Choix d'Amadou (2025)",
    portfolio: [
      { projectTitle: "Les Nuits de Cocody (2024)", role: "Rôle Principal", year: 2024 },
      { projectTitle: "Le Choix d'Amadou (2025)", role: "Seconde Équipe", year: 2025 }
    ]
  });

  // Professional Campaign creation states (prefilled with a draft/active campaign)
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignAmount, setCampaignAmount] = useState(15000000);
  const [campaignSynopsis, setCampaignSynopsis] = useState("");
  const [campaignSaved, setCampaignSaved] = useState(false);
  const [createdCampaigns, setCreatedCampaigns] = useState<any[]>([
    {
      id: "camp-default",
      title: "La Lagune Ébène (Documentaire)",
      targetAmount: 15000000,
      raisedAmount: 5450000,
      synopsis: "Une exploration poétique et visuelle des chants ancestraux et des rituels des pêcheurs Ébriés face à l'urbanisation rapide de la lagune d'Abidjan.",
      backersCount: 52,
      deadline: "31 Décembre 2026",
      cover: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=600"
    }
  ]);

  const exportProfessionalPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const name = userAccount.name;
    const role = savedDossier?.role || newRole || "CINÉASTE PRO";
    const bio = savedDossier?.bio || newBio || "Aucune biographie de parcours enregistrée.";
    const years = savedDossier?.years || yearsExp;
    const email = userAccount.email;
    
    // Parse skills
    const skillsList = savedDossier?.skills || newSkills.split(",").map((s: string) => s.trim()).filter(Boolean);
    const skillsHTML = skillsList && skillsList.length > 0
      ? skillsList.map((sk: string) => `
          <span style="font-family: 'Montserrat', sans-serif; background: #fafafa; border: 1px solid #111; color: #111; padding: 4px 10px; font-size: 11px; font-weight: bold; margin: 4px; display: inline-block; text-transform: uppercase;">
            ${sk}
          </span>
        `).join("")
      : `<span style="color: #666; font-style: italic;">Aucune compétence renseignée</span>`;

    // References
    const ref1Val = savedDossier?.portfolio1 || portfolio1 || "Non Spécifié";
    const ref2Val = savedDossier?.portfolio2 || portfolio2 || "Non Spécifié";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>DOSSIER_ARTISTIQUE_${name.toUpperCase().replace(/\s+/g, "_")}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Montserrat:wght@400;500;700&display=swap');
            
            @page {
              size: A4 portrait;
              margin: 15mm;
            }

            * {
              box-sizing: border-box;
            }

            body {
              background-color: #ffffff;
              color: #0c0c0c;
              font-family: 'Times New Roman', Times, serif;
              line-height: 1.5;
              padding: 0;
              margin: 0;
            }

            .container {
              border: 1px solid #111111;
              padding: 24px;
              min-height: 260mm;
              position: relative;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }

            .outer-border {
              border: 3px double #111111;
              padding: 4px;
            }

            .header {
              text-align: center;
              border-bottom: 2px solid #111111;
              padding-bottom: 15px;
              margin-bottom: 20px;
            }

            .republic {
              font-family: 'Montserrat', sans-serif;
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 4px;
              text-transform: uppercase;
              margin: 0 0 6px 0;
            }

            .ministry {
              font-family: 'Montserrat', sans-serif;
              font-size: 9px;
              font-weight: 500;
              letter-spacing: 1px;
              text-transform: uppercase;
              color: #444;
              margin: 0 0 12px 0;
            }

            .logo-placeholder {
              font-family: 'Cinzel', serif;
              font-size: 20px;
              font-weight: 800;
              letter-spacing: 3px;
              color: #f97316;
              text-transform: uppercase;
              margin: 12px 0;
            }

            .doc-title {
              font-family: 'Cinzel', serif;
              font-size: 22px;
              font-weight: 700;
              letter-spacing: 1px;
              text-transform: uppercase;
              margin: 10px 0 0 0;
              text-decoration: underline;
            }

            .profile-panel {
              margin-bottom: 20px;
            }

            .role-badge {
              font-family: 'Montserrat', sans-serif;
              font-size: 11px;
              font-weight: 700;
              letter-spacing: 3px;
              color: #f97316;
              text-transform: uppercase;
              margin-bottom: 5px;
            }

            .artist-name {
              font-size: 34px;
              font-style: italic;
              font-weight: bold;
              margin: 0 0 12px 0;
              letter-spacing: -0.5px;
            }

            .bio-text {
              font-size: 13.5px;
              text-align: justify;
              color: #222;
              margin: 0 0 20px 0;
              line-height: 1.6;
            }

            .section-header {
              font-family: 'Cinzel', serif;
              font-size: 13px;
              font-weight: 700;
              letter-spacing: 2px;
              text-transform: uppercase;
              border-bottom: 1px dashed #111111;
              padding-bottom: 4px;
              margin: 20px 0 12px 0;
            }

            .grid-table {
              display: grid;
              grid-template-cols: 1fr 1fr;
              gap: 12px;
            }

            .meta-block {
              margin-bottom: 12px;
            }

            .meta-label {
              font-family: 'Montserrat', sans-serif;
              font-size: 9px;
              font-weight: 700;
              letter-spacing: 1px;
              text-transform: uppercase;
              color: #666;
              margin-bottom: 4px;
            }

            .meta-value {
              font-size: 13.5px;
              font-weight: bold;
            }

            .skills-container {
              margin: 8px 0;
            }

            .stamp-area {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-top: 25px;
              padding-top: 15px;
              border-top: 1px solid #eaeaea;
            }

            .seal-badge {
              border: 2px solid #000;
              padding: 8px 12px;
              text-align: center;
              font-family: 'Montserrat', sans-serif;
              font-size: 8.5px;
              font-weight: 700;
              letter-spacing: 1.5px;
              text-transform: uppercase;
              transform: rotate(-1.5deg);
              background: #fff;
            }

            .signature {
              text-align: right;
              font-family: 'Montserrat', sans-serif;
              font-size: 9.5px;
              color: #333;
            }

            .signature-line {
              width: 130px;
              border-bottom: 1px solid #111;
              margin-top: 30px;
              display: inline-block;
            }

            .footer-legal {
              text-align: center;
              font-family: 'Montserrat', sans-serif;
              font-size: 8px;
              color: #777;
              letter-spacing: 0.5px;
              text-transform: uppercase;
              margin-top: 30px;
            }

            .btn-print {
              position: fixed;
              top: 20px;
              right: 20px;
              background-color: #f97316;
              color: white;
              border: none;
              padding: 10px 18px;
              font-family: 'Montserrat', sans-serif;
              font-size: 12px;
              font-weight: bold;
              cursor: pointer;
              text-transform: uppercase;
              letter-spacing: 1px;
              box-shadow: 0 4px 10px rgba(0,0,0,0.15);
              transition: all 0.2s;
            }

            .btn-print:hover {
              background-color: #ea580c;
              transform: translateY(-1px);
            }

            @media print {
              .btn-print {
                display: none;
              }
              body {
                background: none;
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <button class="btn-print" onclick="window.print()">Imprimer / Enregistrer PDF</button>

          <div class="outer-border">
            <div class="container">
              <div>
                <div class="header">
                  <div class="republic">République de Côte d'Ivoire</div>
                  <div class="ministry">Ministère de la Culture et de la Francophonie</div>
                  <div class="logo-placeholder">CinéCI • Côte d'Ivoire Cinema</div>
                  <div class="doc-title">Dossier d'Agrément Professionnel</div>
                </div>

                <div class="profile-panel">
                  <div class="role-badge">${role} / Répertoire National</div>
                  <h1 class="artist-name">${name}</h1>
                  <p class="bio-text">${bio}</p>

                  <div class="section-header">Données Administratives & Expérience</div>
                  <div class="grid-table">
                    <div class="meta-block">
                      <div class="meta-label">ID Matricule Unique</div>
                      <div class="meta-value">CI-PRO-${userAccount.email.toUpperCase().replace(/[^A-Z0-9]/g, "").substring(0, 8)}</div>
                    </div>
                    <div class="meta-block">
                      <div class="meta-label">Années d'Exercice</div>
                      <div class="meta-value">${years} Ans d'activité validés</div>
                    </div>
                    <div class="meta-block">
                      <div class="meta-label">Courriel Certifié</div>
                      <div class="meta-value" style="color: #f97316;">${email}</div>
                    </div>
                    <div class="meta-block">
                      <div class="meta-label">Filiation BURIDA & FONSIC</div>
                      <div class="meta-value" style="color: #16a34a;">Validée (A+)</div>
                    </div>
                  </div>

                  <div class="section-header">Compétences Artistiques Majeures</div>
                  <div class="skills-container">
                    ${skillsHTML}
                  </div>

                  <div class="section-header">Références de Projets Enregistrées</div>
                  <div class="grid-table">
                    <div class="meta-block">
                      <div class="meta-label">Référence Majeure #1</div>
                      <div class="meta-value" style="font-style: italic;">${ref1Val}</div>
                    </div>
                    <div class="meta-block">
                      <div class="meta-label">Référence Majeure #2</div>
                      <div class="meta-value" style="font-style: italic;">${ref2Val}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div class="stamp-area">
                  <div class="seal-badge">
                    Direction Nationale du Cinéma<br/>
                    Sceau Officiel de l'État<br/>
                    <span style="font-size: 8px; color: #f97316;">CONFORME</span>
                  </div>
                  <div class="signature">
                    Pour le Comité d'Agrément,<br/>
                    Abidjan, le ${new Date().toLocaleDateString("fr-FR")}<br/>
                    <div class="signature-line"></div>
                  </div>
                </div>

                <div class="footer-legal">
                  Ce document numérique agréé confère le statut officiel de créateur conformément au code du cinéma ivoirien.<br/>
                  Tout abus ou falsification est passible de sanctions conformément aux directives du burida.
                </div>
              </div>
            </div>
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const formatFCFA = (amount: number) => {
    return new Intl.NumberFormat("fr-CI", { style: "currency", currency: "XOF" })
      .format(amount)
      .replace("XOF", "FCFA");
  };

  const handleToggleUserMode = () => {
    const nextType = userAccount.type === "spectateur" ? "professionnel" : "spectateur";
    onToggleUserType(nextType);
  };

  const handleUpdateInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUserDetails(profileName, profileEmail);
    setIsEditing(false);
  };

  const handleSaveTalentProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const dossier = {
      role: newRole,
      bio: newBio,
      skills: newSkills.split(",").map(s => s.trim()).filter(Boolean),
      years: yearsExp,
      portfolio: [
        portfolio1 ? { projectTitle: portfolio1, role: "Rôle Principal", year: 2024 } : null,
        portfolio2 ? { projectTitle: portfolio2, role: "Seconde Équipe", year: 2025 } : null
      ].filter(Boolean)
    };
    
    setSavedDossier(dossier);
    setHasSubmittedDossier(true);
    setProfileSavedMsg(true);
    setTimeout(() => setProfileSavedMsg(false), 4000);
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignTitle || !campaignSynopsis) return;

    const newCampaign = {
      id: `camp-${Date.now()}`,
      title: campaignTitle,
      director: userAccount.name,
      targetAmount: campaignAmount,
      raisedAmount: 0,
      synopsis: campaignSynopsis,
      backersCount: 0,
      deadline: "31 Décembre 2026",
      cover: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=600"
    };

    setCreatedCampaigns([newCampaign, ...createdCampaigns]);
    setCampaignSaved(true);
    setCampaignTitle("");
    setCampaignSynopsis("");
    setTimeout(() => setCampaignSaved(false), 4000);
  };

  // Date parsing helper
  const parseDDMMYYYY = (dateStr: string) => {
    if (!dateStr) return Date.now();
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return isNaN(d.getTime()) ? Date.now() : d.getTime();
    }
    return Date.now();
  };

  // Compile unified timeline events
  const timelineEvents = [
    ...(userAccount.bookedTickets || []).map((t, idx) => {
      const ev = initialEvents.find(e => e.id === t.eventId);
      return {
        id: `ticket-${t.eventId}-${idx}-${t.dateBooked}`,
        type: "ticket" as const,
        date: t.dateBooked,
        title: ev?.title || "Séance CinéCI",
        cost: ev?.price || 0,
        detail: `Réservation d'un fauteuil (${t.seat}) - ${ev?.venue || "Abidjan"} à ${ev?.time || "19:00"}`,
        timestamp: parseDDMMYYYY(t.dateBooked)
      };
    }),
    ...(userAccount.investments || []).map((inv, idx) => {
      const proj = initialProjects.find(p => p.id === inv.projectId);
      return {
        id: `fund-${inv.projectId}-${idx}-${inv.dateInvested}`,
        type: "fund" as const,
        date: inv.dateInvested,
        title: proj?.title || "Mécénat Film Éburnéen",
        cost: inv.amount,
        detail: `Mécénat pour la production cinématographique nationale - Projet de ${proj?.director || "Réalisateur Ivoirien"}`,
        timestamp: parseDDMMYYYY(inv.dateInvested)
      };
    })
  ].sort((a, b) => b.timestamp - a.timestamp); // Sorted newest first

  const totalAmountInvested = (userAccount.investments || []).reduce((acc, curr) => acc + curr.amount, 0);
  const totalTicketsBought = userAccount.bookedTickets?.length || 0;

  // Gamified Spectator Status Level
  const actionCount = 
    (userAccount.bookedTickets?.length || 0) + 
    (userAccount.investments?.length || 0) + 
    ((userAccount.watchHistory || []).length);

  // Experience level system
  const culturalScorePoints = (totalTicketsBought * 200) + Math.floor(totalAmountInvested / 100);

  let nextLevelPoints = 500;
  let spectatorTitle = "Cinéphile Émérillon 🥚";
  let spectatorColor = "text-zinc-400 border-zinc-800 bg-zinc-900/40";
  let spectatorSub = "Explorez l'application, prenez des tickets ou mécénez des projets !";
  let nextLevelName = "Spectateur Engagé 🎬";
  let progressPercentage = 0;

  if (culturalScorePoints >= 1500) {
    spectatorTitle = "Mécène d'Or de Côte d'Ivoire 👑";
    spectatorColor = "text-sky-400 border-sky-500/25 bg-sky-950/10";
    spectatorSub = "Pilier estimé de l'industrie cinématographique éburnéenne !";
    nextLevelPoints = 5000;
    nextLevelName = "Mécène Céleste du 7e Art 🌟";
    progressPercentage = Math.min(((culturalScorePoints - 1500) / 3500) * 100, 100);
  } else if (culturalScorePoints >= 500) {
    spectatorTitle = "Spectateur Engagé 🎬";
    spectatorColor = "text-amber-500 border-amber-500/20 bg-amber-500/5";
    spectatorSub = "Bravo, vous soutenez activement le 7ème art national !";
    nextLevelPoints = 1500;
    nextLevelName = "Mécène d'Or de Côte d'Ivoire 👑";
    progressPercentage = Math.min(((culturalScorePoints - 500) / 1000) * 100, 100);
  } else {
    progressPercentage = Math.min((culturalScorePoints / 500) * 100, 100);
  }

  return (
    <div className="space-y-8" id="profile-section">
      
      {/* Interactive Avatar Selection Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-850 p-6 md:p-8 rounded-2xl max-w-md w-full space-y-5 shadow-2xl relative" id="avatar-modifier-overlay-popup">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase font-black">REPERTOIRE D'IDENTITÉ</span>
                <h4 className="text-base font-bold text-white uppercase tracking-tight">Modifier l'image de profil</h4>
              </div>
              <button 
                onClick={() => setShowAvatarModal(false)}
                className="text-zinc-500 hover:text-white transition-all text-xs font-mono border border-zinc-900 px-2 py-0.5 cursor-pointer"
              >
                ✕ Fermer
              </button>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed font-sans font-light">
              Donnez un visage à votre parcours culturel ou professionnel. Sélectionnez un de nos portraits d'auteurs, insérez l'adresse URL d'une image, ou chargez votre propre fichier d'identité.
            </p>

            {/* Upload File Input Button selector */}
            <div className="p-4 bg-zinc-900/40 border border-dashed border-zinc-850 rounded-xl space-y-2 text-center">
              <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider font-extrabold flex items-center justify-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-amber-400" /> Charger un fichier d'image local
              </span>
              <p className="text-[9px]/relaxed text-zinc-550 italic mb-2">Formats PNG, JPG ou GIF décodés instantanément.</p>
              <label className="inline-block px-3.5 py-1.5 bg-amber-500 text-black hover:bg-amber-400 transition-all font-mono text-[9.5px] font-bold uppercase rounded cursor-pointer active:scale-95">
                Parcourir mes photos...
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden" 
                />
              </label>
            </div>

            {/* Custom inputs URL block */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 uppercase block">Ou coller une URL d'image existante</label>
              <div className="flex gap-2">
                <input 
                  type="url" 
                  placeholder="https://exemples.com/votre_avatar.jpg"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-xs text-white rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customAvatarUrl.trim()) {
                      onUpdateUserDetails(userAccount.name, userAccount.email, customAvatarUrl.trim());
                      setCustomAvatarUrl("");
                      setShowAvatarModal(false);
                    }
                  }}
                  className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-white font-mono text-[10px] font-bold rounded uppercase cursor-pointer border border-zinc-800"
                >
                  Appliquer
                </button>
              </div>
            </div>

            {/* Preset select visual grid */}
            <div className="space-y-2 pt-1.5 border-t border-zinc-900/60">
              <span className="text-[9.5px] font-mono uppercase text-zinc-500 block font-bold">Portraits et modèles prédéfinis :</span>
              <div className="grid grid-cols-3 gap-2">
                {avatarPresets.map((preset, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      onUpdateUserDetails(userAccount.name, userAccount.email, preset.url);
                      setShowAvatarModal(false);
                    }}
                    className="group relative aspect-square rounded overflow-hidden border border-zinc-900 hover:border-amber-500/50 transition-all text-left bg-zinc-950 flex flex-col justify-end p-1.5 cursor-pointer"
                  >
                    <img src={preset.url} alt={preset.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-250" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    <span className="relative z-10 text-[7px] text-white/95 font-mono tracking-tight font-black uppercase truncate">{preset.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Top account header */}
      <div 
        className="bg-zinc-950 rounded-2xl border border-zinc-850 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden"
        id="profile-hero"
      >
        <div className="absolute top-0 left-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl font-mono pointer-events-none" />
        
        <div className="flex items-center gap-4 relative">
          <div 
            onClick={() => setShowAvatarModal(true)}
            className="group relative w-16 h-16 md:w-20 md:h-20 rounded-full border bg-[#050505] border-zinc-805 flex items-center justify-center text-amber-500 font-extrabold text-2xl uppercase overflow-hidden cursor-pointer"
            title="Modifier l'image de profil"
          >
            {userAccount.avatar && (userAccount.avatar.startsWith("http") || userAccount.avatar.startsWith("data:")) ? (
              <img src={userAccount.avatar} alt={userAccount.name} className="w-full h-full object-cover group-hover:opacity-40 transition-opacity" />
            ) : (
              <span className="group-hover:opacity-20 transition-opacity">{userAccount.avatar || userAccount.name.charAt(0) || "U"}</span>
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
              <Camera className="w-4 h-4 text-amber-500 animate-bounce" />
              <span className="text-[7.5px] uppercase font-mono tracking-wider font-extrabold text-amber-550">Modifier</span>
            </div>
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-black rounded-full z-10" title="Connecté" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">{userAccount.name}</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                userAccount.type === "spectateur" ? "bg-amber-500 text-black animate-pulse" : "bg-sky-500 text-white"
              }`}>
                {userAccount.type === "spectateur" ? "Spectateur Actif 🔴" : "Cinéaste Pro"}
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-mono">{userAccount.email}</p>
            <p className="text-xs text-zinc-400 font-mono flex items-center gap-1.5 pt-0.5">
              <MapPin className="w-3 h-3 text-amber-500" /> Côte d'Ivoire
            </p>
          </div>
        </div>

        {/* Action Toggle buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto relative">
          <button
            onClick={handleToggleUserMode}
            id="toggle-role-mode-btn"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-widest font-mono rounded-none transition-all border border-zinc-805 cursor-pointer"
          >
            <Radio className="w-4 h-4 text-amber-500 animate-pulse" />
            BASCULER EN PRO DE LA FILIÈRE
          </button>
        </div>
      </div>

      {/* Main Grid: Info Cards + Sub-features */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left pane: Profile Management / User Listings */}
        <div className="lg:col-span-8 space-y-8" id="profile-details-grid">
          
          {/* SPECTATEUR EXCLUSIVE VIEWPORT */}
          {userAccount.type === "spectateur" && (
            <>
              {/* Gamified Level Banner */}
              <div className={`p-5 border rounded-xl flex items-center justify-between gap-6 ${spectatorColor}`} id="spectateur-level-block">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono tracking-widest text-[#999] uppercase">GRADE CINÉPHILE</span>
                  <h4 className="text-base font-bold font-serif italic text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500 shrink-0" /> {spectatorTitle}
                  </h4>
                  <p className="text-xs text-zinc-400 font-sans font-light mt-1">{spectatorSub}</p>
                </div>
                <div className="text-center font-mono shrink-0">
                  <span className="text-sm font-bold text-white block">{actionCount}</span>
                  <span className="text-[8px] text-zinc-500 uppercase tracking-widest block">ACTIONS Clés</span>
                </div>
              </div>

              {/* Gamified Cultural Timeline Board */}
              <div className="bg-gradient-to-b from-zinc-950 to-[#0c0c0c] border border-zinc-850 p-6 rounded-xl space-y-6" id="cultural-journey-timeline">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-900 pb-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase font-black">FEUILLES DE ROUTE & MILÉSIMES</span>
                    <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                      <Sparkles className="text-amber-500 w-4 h-4 animate-pulse" /> Frise Chronologique de votre engagement
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans font-light">
                      Chaque action débloque des points d'influence pour soutenir directement l'écosystème du cinéma ivoirien.
                    </p>
                  </div>
                  
                  {/* Category Filter Pills */}
                  <div className="flex bg-[#050505] p-1 border border-zinc-900 rounded text-[10px] font-mono self-start">
                    {[
                      { key: "tous", label: "Tous" },
                      { key: "ticket", label: "Billets Actifs" },
                      { key: "fund", label: "Mécénats" }
                    ].map(tab => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTimelineFilter(tab.key as any)}
                        className={`px-3 py-1 rounded transition-all cursor-pointer ${
                          timelineFilter === tab.key 
                            ? "bg-amber-500 text-black font-extrabold" 
                            : "text-zinc-500 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Score and XP Rank progress map */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 bg-[#070707]/60 p-4 border border-zinc-900/50">
                  <div className="sm:col-span-5 space-y-1">
                    <span className="text-[9px] text-zinc-550 uppercase tracking-widest font-mono">Rang Culturel Cumulé</span>
                    <span className="text-white font-bold text-xs block tracking-wide">{spectatorTitle}</span>
                    <span className="text-[10px] text-zinc-400 font-sans font-light">
                      Total : <strong className="text-amber-500 font-bold font-mono">{culturalScorePoints.toLocaleString()} XP</strong>
                    </span>
                  </div>

                  <div className="sm:col-span-7 space-y-2">
                    <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                      <span>Niveau Actuel</span>
                      <span className="text-zinc-400 font-bold">{nextLevelName}</span>
                    </div>
                    {/* Progress percentage bar dynamic visual */}
                    <div className="w-full h-2 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden relative">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-1000"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[8px] font-mono text-zinc-600">
                      <span>Progrès : {Math.round(progressPercentage)}%</span>
                      {culturalScorePoints < nextLevelPoints && (
                        <span>Encore {nextLevelPoints - culturalScorePoints} XP requis</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* The Timeline Axis listing */}
                {timelineEvents.filter(ev => timelineFilter === "tous" || ev.type === timelineFilter).length === 0 ? (
                  <div className="text-center py-8 bg-[#070707]/40 rounded-lg border border-dashed border-zinc-900 font-mono text-zinc-500 text-xs">
                    <History className="w-5 h-5 mx-auto text-zinc-800 mb-1" />
                    Aucun jalon d'engagement correspondant à ce filtre.
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-5 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-zinc-900" id="chronological-frise-view">
                    {timelineEvents
                      .filter(ev => timelineFilter === "tous" || ev.type === timelineFilter)
                      .map((timelineEv) => {
                        const isTicket = timelineEv.type === "ticket";
                        return (
                          <div key={timelineEv.id} className="relative group" id={`timeline-stop-${timelineEv.id}`}>
                            {/* Chronological Pin bubble */}
                            <div className={`absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full border bg-black transition-all duration-200 group-hover:scale-125 ${
                              isTicket 
                                ? "border-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.3)]" 
                                : "border-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.3)]"
                            }`} />

                            <div className="bg-[#0b0b0b]/60 hover:bg-[#0f0f0f]/40 border border-zinc-900/80 hover:border-zinc-800 p-4 rounded-lg transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center flex-wrap gap-2">
                                  <span className="text-[10px] text-zinc-400 font-mono bg-zinc-950 px-2 py-0.5 border border-zinc-900">
                                    {timelineEv.date}
                                  </span>
                                  <span className={`text-[8px] font-mono uppercase tracking-widest font-black px-1.5 py-0.2 border ${
                                    isTicket 
                                      ? "bg-amber-500/10 border-amber-500/15 text-amber-500" 
                                      : "bg-emerald-500/10 border-emerald-500/15 text-emerald-400"
                                  }`}>
                                    {isTicket ? "Entrée Salle Physique" : "Mécénat Film National"}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-white uppercase mt-1 leading-snug">{timelineEv.title}</h4>
                                <p className="text-[11px] text-zinc-450 font-sans font-light">
                                  {timelineEv.detail}
                                </p>
                              </div>

                              <div className="text-right sm:self-center shrink-0">
                                <span className={`text-xs font-bold font-mono block ${isTicket ? "text-amber-500" : "text-emerald-400"}`}>
                                  {formatFCFA(timelineEv.cost)}
                                </span>
                                <span className="text-[8px] text-zinc-650 uppercase tracking-widest font-mono">
                                  {isTicket ? "+200 XP Débloqués" : `+${Math.floor(timelineEv.cost / 100)} XP Influence`}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Watchlist Playlist Grid */}
              <div className="space-y-4" id="watchlist-block">
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <Heart className="text-amber-500 w-5 h-5 fill-amber-500/10" /> Ma Playlist & Prochaines Séances ({(userAccount.watchlist || []).length})
                </h3>

                {(!userAccount.watchlist || userAccount.watchlist.length === 0) ? (
                  <div className="text-center py-10 bg-zinc-950 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs p-8 max-w-md mx-auto space-y-2">
                    <Film className="w-5 h-5 mx-auto text-zinc-700" />
                    <p className="uppercase tracking-widest text-zinc-400">Votre Playlist est vide</p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed font-sans font-light">
                      Faites votre choix sur l'onglet cinéma en aimant vos bandes-annonces ou films préférés pour les retrouver ici.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {userAccount.watchlist.map((movieId) => {
                      const movie = initialMovies.find(m => m.id === movieId);
                      if (!movie) return null;
                      return (
                        <div key={movie.id} className="bg-zinc-950 rounded-xl border border-zinc-850 overflow-hidden flex h-24 group relative">
                          <img
                            src={movie.cover}
                            alt={movie.title}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = getBackupCover(movie.id, movie.cover);
                            }}
                            className="w-20 object-cover grayscale group-hover:grayscale-0 transition-all shrink-0"
                          />
                          <div className="p-3 flex-1 flex flex-col justify-between overflow-hidden">
                            <div>
                              <h4 className="text-xs font-bold text-white truncate">{movie.title}</h4>
                              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{movie.genre} • {movie.year}</p>
                            </div>
                            {onQuickPlayMovie && (
                              <button 
                                onClick={() => onQuickPlayMovie(movie)}
                                className="text-[9px] font-mono text-amber-500 uppercase font-bold flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                              >
                                ÉCOUTER / LIRE <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Streaming View History */}
              <div className="space-y-4" id="watch-history-block">
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <History className="text-amber-500 w-5 h-5" /> Films visionnés / Historique ({(userAccount.watchHistory || []).length})
                </h3>

                {(!userAccount.watchHistory || userAccount.watchHistory.length === 0) ? (
                  <div className="text-center py-6 bg-zinc-950 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs">
                    Aucun historique de visionnage pour le moment. Lancez un film ou un court-métrage !
                  </div>
                ) : (
                  <div className="space-y-2.5 font-mono text-xs">
                    {userAccount.watchHistory.map((movieId) => {
                      const movie = initialMovies.find(m => m.id === movieId);
                      if (!movie) return null;
                      return (
                        <div key={movieId} className="bg-zinc-900/30 p-3 rounded-lg border border-zinc-905 flex justify-between items-center hover:bg-zinc-900/50 transition-all">
                          <div className="flex items-center gap-3">
                            <History className="w-3.5 h-3.5 text-amber-500/50 shrink-0" />
                            <div>
                              <span className="font-bold text-zinc-300 block text-xs">{movie.title}</span>
                              <span className="text-[9px] text-[#666]">{movie.duration} • {movie.director}</span>
                            </div>
                          </div>
                          {onQuickPlayMovie && (
                            <button
                              onClick={() => onQuickPlayMovie(movie)}
                              className="text-[9.5px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 hover:bg-amber-500 hover:text-black transition-all cursor-pointer"
                            >
                              Revoir
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* PROFESSIONNEL MODE VIEWPORT */}
          {userAccount.type === "professionnel" && (
            <>
              {/* Pro Dashboard Header statistics card */}
              <div className="p-5 bg-gradient-to-r from-sky-950/20 to-black border border-sky-900/20 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6" id="pro-stats-panel">
                <div className="space-y-1">
                  <span className="text-[9.5px] font-mono tracking-widest text-sky-400 uppercase font-black">ACCÈS DIRECTORY BURIDA & MINISTÈRE DE LA CULTURE</span>
                  <h4 className="text-base font-bold font-serif italic text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-sky-400" /> Bureau d'Agrément Artistique
                  </h4>
                  <p className="text-xs text-zinc-400 font-sans font-light mt-1">
                    Filiation officielle validée. Utilisez les outils professionnels ci-dessous pour postuler ou lever des fonds.
                  </p>
                </div>
                <div className="flex gap-4 font-mono text-center shrink-0">
                  <div className="px-3 border-r border-zinc-800">
                    <span className="text-base font-bold text-white block">A+</span>
                    <span className="text-[8px] text-zinc-500 uppercase">Visa BURIDA</span>
                  </div>
                  <div>
                    <span className="text-base font-bold text-emerald-400 block">ACTIF</span>
                    <span className="text-[8px] text-zinc-500 uppercase">État Fiche</span>
                  </div>
                </div>
              </div>

              {/* Show beautiful professional card summary once they submitted a portfolio */}
              {(hasSubmittedDossier || savedDossier) && (
                <div className="space-y-4" id="artist-card-preview">
                  <div className="flex flex-row justify-between items-center gap-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#888] font-mono">
                      ✓ Ma Carte de Visite Professionnelle
                    </h3>
                    <button
                      onClick={exportProfessionalPDF}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-black uppercase text-[9.5px] tracking-wider transition-all duration-200 cursor-pointer shadow-lg active:scale-95 shrink-0"
                      title="Télécharger le Dossier d'Agrément Pro en format PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-black" /> Exporter PDF
                    </button>
                  </div>
                  
                  <div className="bg-gradient-to-b from-zinc-950 to-black border border-sky-900/20 p-6 shadow-2xl relative overflow-hidden">
                    {/* Visual Sky blue carpet banner accent decoration to look VIP pro */}
                    <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-sky-800 via-sky-500 to-sky-950" />
                    
                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      <div className="space-y-3 flex-1 font-mono">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-amber-500 font-extrabold tracking-widest uppercase text-[10px]">REPRÈS ARTISTIQUE AGRÉÉ : {savedDossier?.role || "CINÉASTE PRO"}</span>
                        </div>
                        
                        <div className="space-y-1">
                          <h4 className="text-2xl font-serif italic text-white">{userAccount.name}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed font-sans font-light">{savedDossier?.bio || "Pas de biographie enregistrée."}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-y-3 pt-3 text-[11px] border-t border-zinc-900 mt-4 uppercase">
                          <div>
                            <span className="text-zinc-600 block text-[8px] tracking-widest">SÉLECTION PARCOURS</span>
                            <span className="text-white font-bold">{savedDossier?.years || yearsExp} ans d'exercice</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block text-[8px] tracking-widest">CONTACT RAPIDE</span>
                            <span className="text-amber-500 font-bold">{userAccount.email}</span>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-2">
                          <span className="text-[7.5px] text-zinc-650 block tracking-widest">COMPÉTENCES CAPITALES</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {savedDossier?.skills?.map((sk: string, i: number) => (
                              <span key={i} className="text-[9.5px] bg-zinc-900 text-zinc-400 border border-zinc-805 px-2 py-0.5 font-bold">
                                {sk}
                              </span>
                            )) || <span className="text-zinc-500">Aucune</span>}
                          </div>
                        </div>
                      </div>

                      {/* Mock QR badge */}
                      <div className="w-24 h-24 bg-[#0a0a0a] border border-zinc-850 p-3 shrink-0 flex flex-col justify-between items-center text-center font-mono">
                        <div className="w-10 h-10 rounded border border-sky-900/30 flex items-center justify-center bg-sky-950/10">
                          <ShieldCheck className="w-5 h-5 text-sky-400" />
                        </div>
                        <span className="text-[8px] tracking-widest text-[#555] uppercase block font-bold">CinéCI Pro</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Creator start crowdfunding campaign widget */}
              <div className="bg-zinc-950 p-6 border border-zinc-850/80 space-y-5" id="pro-create-campaign-widget">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 bg-sky-500/10 text-sky-400 px-2 py-0.5 text-[8.5px] font-mono tracking-widest uppercase font-black">
                    <Coins className="w-3.5 h-3.5 text-current" /> CRÉATION DE PROJET DE FINANCEMENT
                  </div>
                  <h3 className="text-lg font-serif italic text-white">Lancer une Campagne de Crowd-sourcing</h3>
                  <p className="text-xs text-zinc-400 font-sans font-light">
                    Déposez une opportunité de mécénat et collectez des fonds auprès des spectateurs éburnéens pour amorcer la production de votre prochain scénario.
                  </p>
                </div>

                {campaignSaved && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded text-[10.5px] font-mono animate-fade-in text-center font-bold">
                    ✓ Campagne soumise au Secrétariat Général du Comité Cinéma. Prête pour le crowdfunding !
                  </div>
                )}

                <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="space-y-1">
                    <label className="text-zinc-500 uppercase block">Titre du Projet Cinématique</label>
                    <input
                      type="text"
                      required
                      value={campaignTitle}
                      onChange={(e) => setCampaignTitle(e.target.value)}
                      placeholder="Ex: Horizon Ivoirien"
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-white rounded focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-zinc-500 uppercase block">Budget Cible Requis (FCFA)</label>
                    <input
                      type="number"
                      required
                      value={campaignAmount}
                      onChange={(e) => setCampaignAmount(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-white rounded focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-zinc-500 uppercase block">Pitch / Synopsis Artistique (Max 200m)</label>
                    <textarea
                      required
                      rows={2}
                      value={campaignSynopsis}
                      onChange={(e) => setCampaignSynopsis(e.target.value)}
                      placeholder="Un thriller romantique mettant en lumière les nuits de Côte d'Ivoire..."
                      className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-white rounded focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold uppercase text-xs tracking-widest rounded-none transition-colors cursor-pointer"
                    >
                      Enregistrer ma demande de mécénat FONSIC
                    </button>
                  </div>
                </form>

                {/* My Active created campaigns list */}
                {createdCampaigns.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-zinc-900" id="created-campaigns-list">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Mes Campagnes en Cours ({createdCampaigns.length})</span>
                    <div className="space-y-3">
                      {createdCampaigns.map((camp) => (
                        <div key={camp.id} className="bg-zinc-900/40 p-4 border border-zinc-900 font-mono text-xs flex justify-between items-center gap-4">
                          <div className="space-y-1 flex-1">
                            <h4 className="font-bold text-white text-sm italic">{camp.title}</h4>
                            <p className="text-zinc-500 text-[10px] line-clamp-1">{camp.synopsis}</p>
                            <span className="px-2 py-0.2 bg-yellow-500/10 text-yellow-500 border border-yellow-500/25 text-[8.5px] rounded font-bold inline-block">
                              ÉVALUATION FONSIC EN COURS
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-amber-500 font-bold block">{formatFCFA(camp.targetAmount)}</span>
                            <span className="text-[8.5px] text-[#444] uppercase tracking-widest block">BUT FINANCE</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* User tickets list block (Shared for both roles, but layout depends on list size) */}
          <div className="space-y-4" id="booked-tickets-list">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Ticket className="text-amber-500 w-5 h-5 rotate-12" /> Mes Billets & Pass d'Accès ({userAccount.bookedTickets.length})
            </h3>

            {userAccount.bookedTickets.length === 0 ? (
              <div className="text-center py-8 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs">
                Aucun billet réservé pour l'instant. Visitez l'onglet Billetterie pour en réserver un !
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {userAccount.bookedTickets.map((t, idx) => {
                  const ev = initialEvents.find(e => e.id === t.eventId);
                  return ev ? (
                    <div key={idx} className="bg-[#0b0b0b] p-4 rounded-xl border border-zinc-850 space-y-3 font-mono">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-[#f5f5f5] bg-sky-600 px-2 py-0.5">
                          FAUTEUIL {t.seat}
                        </span>
                        <span className="text-[9px] text-[#555]">{t.dateBooked}</span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{ev.title}</h4>
                        <p className="text-[10.5px] text-zinc-400 mt-1">{ev.date} à {ev.time}</p>
                        <p className="text-[10px] text-[#555] truncate mt-1">{ev.venue}</p>
                      </div>
                      <div className="border-t border-zinc-900 pt-2 flex items-center justify-between text-[10px]">
                        <span className="text-amber-500 font-bold">{formatFCFA(ev.price)}</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Billet Actif
                        </span>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* User crowdfunding donations list block (Shared) */}
          <div className="space-y-4" id="projects-backed-list">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2 font-sans">
              <Coins className="text-amber-500 w-5 h-5" /> Mes Mécénats & Soutiens Cinéma ({userAccount.investments.length})
            </h3>

            {userAccount.investments.length === 0 ? (
              <div className="text-center py-8 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs">
                Vous n'avez pas encore financé d'œuvres cinématographiques. Visitez l'onglet Financement !
              </div>
            ) : (
              <div className="space-y-3 font-mono text-xs">
                {userAccount.investments.map((inv, idx) => {
                  const proj = initialProjects.find(p => p.id === inv.projectId);
                  return proj ? (
                    <div key={idx} className="bg-zinc-950 p-4 rounded-lg border border-zinc-850 flex justify-between items-center gap-4">
                      <div>
                        <h4 className="font-bold text-zinc-200 text-sm italic">{proj.title}</h4>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Donateur enregistré pour la post-production</p>
                      </div>
                      <div className="text-right">
                        <span className="text-amber-500 font-bold block text-sm">{formatFCFA(inv.amount)}</span>
                        <span className="text-[9px] text-zinc-650">{inv.dateInvested}</span>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* User outgoing recruiter pings message log block */}
          <div className="space-y-4" id="recruiter-pings-list">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Mail className="text-amber-500 w-5 h-5" /> Propositions de recrutement transmises ({userAccount.messages.length})
            </h3>

            {userAccount.messages.length === 0 ? (
              <div className="text-center py-8 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs font-light">
                Aucun message ou proposition envoyé au marketplace pour l'instant.
              </div>
            ) : (
              <div className="space-y-3.5 font-mono text-xs bg-zinc-950 p-5 rounded-xl border border-zinc-850">
                {userAccount.messages.map((m) => (
                  <div key={m.id} className="border-b border-zinc-900 pb-3 last:border-b-0 last:pb-0 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-zinc-300">Projet: {m.projectName}</span>
                      <span className="text-[10px] text-[#555]">{m.dateStr}</span>
                    </div>
                    <p className="text-zinc-400 bg-zinc-900/40 p-2.5 rounded text-[11px] leading-relaxed font-sans font-light">
                      {m.messageText}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User transactions/payments history list block */}
          <div className="space-y-4 animate-fade-in" id="transactions-history-block">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <CreditCard className="text-amber-500 w-5 h-5" /> Historique des Transactions ({(userAccount.transactions || []).length})
            </h3>

            {(!userAccount.transactions || userAccount.transactions.length === 0) ? (
              <div className="text-center py-8 bg-zinc-900/10 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs">
                Aucune transaction enregistrée pour l'instant. Le registre des paiements est vide.
              </div>
            ) : (
              <div className="bg-[#0b0b0b] rounded-xl border border-zinc-905 overflow-hidden" id="transactions-table-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px] font-mono">
                    <thead>
                      <tr className="border-b border-zinc-900 bg-[#070707] text-zinc-500 uppercase text-[9px] tracking-wider">
                        <th className="p-4 font-bold">Réf / Date</th>
                        <th className="p-4 font-bold">Opération</th>
                        <th className="p-4 font-bold text-center">Canal</th>
                        <th className="p-4 font-bold text-right">Montant</th>
                        <th className="p-4 font-bold text-center">Statut</th>
                        <th className="p-4 font-bold text-center">Facture</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900 text-zinc-300">
                      {userAccount.transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-zinc-900/30 transition-all">
                          <td className="p-4 space-y-0.5">
                            <span className="font-bold text-[#fafafa] block">{tx.id}</span>
                            <span className="text-[10px] text-zinc-650">{tx.date}</span>
                          </td>
                          <td className="p-4 max-w-[180px] break-words">
                            <span className="text-zinc-200 capitalize font-sans text-xs">{tx.title}</span>
                          </td>
                          <td className="p-4 text-center uppercase text-[10px] text-zinc-400">
                            {tx.gateway}
                          </td>
                          <td className="p-4 text-right font-bold text-amber-500 text-xs">
                            {formatFCFA(tx.amount)}
                          </td>
                          <td className="p-4 text-center">
                            <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9.5px] px-2 py-0.5 font-bold">
                              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
                              REUSSI
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                const receiptWindow = window.open("", "_blank");
                                if (!receiptWindow) return;
                                receiptWindow.document.write(`
                                  <!DOCTYPE html>
                                  <html>
                                    <head>
                                      <title>RECU_ACHAT_${tx.id}</title>
                                      <style>
                                        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');
                                        body {
                                          background: #ffffff;
                                          color: #000000;
                                          font-family: 'JetBrains Mono', monospace;
                                          padding: 30px;
                                          max-width: 500px;
                                          margin: 0 auto;
                                        }
                                        .ticket-border {
                                          border: 2px dashed #000;
                                          padding: 30px;
                                        }
                                        .header {
                                          text-align: center;
                                          border-bottom: 2px solid #000;
                                          padding-bottom: 20px;
                                        }
                                        .title {
                                          font-weight: bold;
                                          font-size: 20px;
                                          letter-spacing: -0.5px;
                                          margin: 5px 0;
                                        }
                                        .meta-grid {
                                          border-bottom: 2px dashed #000;
                                          margin-top: 20px;
                                          padding-bottom: 20px;
                                        }
                                        .row {
                                          display: flex;
                                          justify-content: space-between;
                                          margin: 6px 0;
                                          font-size: 13px;
                                        }
                                        .total {
                                          font-size: 18px;
                                          font-weight: bold;
                                          margin-top: 15px;
                                          border-top: 1px dashed #000;
                                          padding-top: 10px;
                                        }
                                        .stamp {
                                          border: 2px solid #16a34a;
                                          color: #16a34a;
                                          padding: 5px 12px;
                                          text-align: center;
                                          font-weight: bold;
                                          transform: rotate(-3deg);
                                          display: inline-block;
                                          margin: 15px 0;
                                          text-transform: uppercase;
                                        }
                                        .footer {
                                          text-align: center;
                                          font-size: 10px;
                                          color: #666;
                                          margin-top: 30px;
                                        }
                                      </style>
                                    </head>
                                    <body>
                                      <div class="ticket-border">
                                        <div class="header">
                                          <div>REPUBLIQUE DE COTE D'IVOIRE</div>
                                          <div class="title">CINÉCI • SOUTIEN</div>
                                          <div style="font-size: 10px;">PLATEFORME NUMERIQUE NATIONALE DE L'INDUSTRIE</div>
                                        </div>
                                        <div class="meta-grid">
                                          <div class="row">
                                            <span>RÉFÉRENCE :</span>
                                            <strong>${tx.id}</strong>
                                          </div>
                                          <div class="row">
                                            <span>DATE DU PAIEMENT :</span>
                                            <strong>${tx.date}</strong>
                                          </div>
                                          <div class="row">
                                            <span>MEMBRE AFFILIÉ :</span>
                                            <strong>${userAccount.name}</strong>
                                          </div>
                                          <div class="row">
                                            <span>CANAL UTILISÉ :</span>
                                            <strong>${tx.gateway} (SecuriPay)</strong>
                                          </div>
                                          <div class="row">
                                            <span>OBJET TRANSACTION :</span>
                                            <strong>${tx.title}</strong>
                                          </div>
                                          <div class="row total">
                                            <span>MONTANT ACQUITTÉ :</span>
                                            <span>${tx.amount.toLocaleString()} FCFA</span>
                                          </div>
                                        </div>
                                        <div style="text-align: center;">
                                          <div class="stamp">ACQUITTE CONFORME • CINÉCI</div>
                                        </div>
                                        <div class="footer">
                                          Reçu fiscal issu pour la préservation de la souveraineté culturelle.<br>
                                          Supervisé par la Commission FONSIC & l'ARTCI de Côte d'Ivoire.
                                        </div>
                                      </div>
                                      <script>
                                        window.onload = function() { window.print(); }
                                      </script>
                                    </body>
                                  </html>
                                `);
                                receiptWindow.document.close();
                              }}
                              className="px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 hover:border-zinc-800 hover:text-white transition-all font-bold cursor-pointer rounded flex items-center gap-1 mx-auto text-[10px]"
                            >
                              <Download className="w-3 h-3 text-amber-500" /> PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right pane: Action parameters / talent portfolio registry form */}
        <div className="lg:col-span-4 space-y-6" id="profile-controls">
          
          {/* CINÉCI CLUB PREMIUM SUBSCRIPTION CARD */}
          <div className="bg-gradient-to-br from-[#0c0c0c] to-[#050505] p-6 border border-amber-500/15 shadow-2xl relative overflow-hidden" id="cineci-club-membership-card">
            {/* Ambient luxury background effects */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-amber-500 block font-black">Club Adhérent Premium</span>
                <h3 className="text-sm font-bold text-[#fafafa] uppercase font-mono tracking-wider">CinéCI Club</h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
            </div>

            {isPremiumUser ? (
              <div className="space-y-4 font-mono pt-3">
                <div className="bg-amber-500/5 border border-amber-500/30 p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold uppercase">
                    <CheckCircle2 className="w-4 h-4 text-amber-500" /> Statut : Membre Club
                  </div>
                  <p className="text-[10.5px] text-zinc-300 font-sans leading-relaxed">
                    Merci pour votre soutien d'adhésion digne de <strong className="text-white text-bold">5 000 FCFA / mois</strong> au profit de la filière nationale.
                  </p>
                </div>
                <div className="text-[9.5px] text-zinc-500 space-y-1 pt-1">
                  <p>• Streaming Illimité : Débloqué HD</p>
                  <p>• Abonnement mensuel : Actif</p>
                  <p>• Redistribution : Direct aux Réalisateurs</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-3">
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  Rejoignez le club privilégié pour débloquer le visionnage en streaming intégral de tous les longs-métrages sans restriction tout en finançant directement nos producteurs.
                </p>
                <div className="p-4 bg-[#0a0a0a] border border-zinc-900 space-y-1 text-center font-mono">
                  <span className="text-amber-500 font-extrabold block text-lg">5 000 FCFA <span className="text-[10px] text-zinc-500 font-normal">/ mois</span></span>
                  <span className="text-[7.5px] text-zinc-550 uppercase tracking-widest block">Sans engagement • Sans frais cachés</span>
                </div>
                <button
                  onClick={onUpgradePrompt}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black font-extrabold uppercase text-xs tracking-widest font-mono cursor-pointer transition-all active:scale-97 text-center block shadow-lg"
                  id="profile-join-club-btn"
                >
                  Adhérer pour 5000 FCFA
                </button>
              </div>
            )}
          </div>
          
          {/* User Account Info Update card */}
          <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-850 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-zinc-400" /> Coordonnées Compte
            </h3>

            {!isEditing ? (
              <div className="space-y-3 font-mono text-xs text-zinc-400">
                <div>
                  <span className="text-zinc-650 block text-[9px] uppercase tracking-wider">Nom complet</span>
                  <span className="text-white font-bold text-xs">{userAccount.name}</span>
                </div>
                <div>
                  <span className="text-zinc-650 block text-[9px] uppercase tracking-wider">Courriel</span>
                  <span className="text-white font-bold text-xs">{userAccount.email}</span>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-semibold rounded text-xs transition-all cursor-pointer"
                >
                  Modifier mes coordonnées
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdateInfo} className="space-y-3 animate-fade-in" id="edit-profile-form">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Mon Nom complet</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-xs text-white rounded focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Adresse Email de contact</label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-xs text-white rounded focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="flex gap-2 pt-1 font-mono text-[11px]">
                  <button
                    type="submit"
                    className="flex-1 py-1 px-2.5 bg-amber-500 text-black font-bold cursor-pointer"
                  >
                    Sauvegarder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileName(userAccount.name);
                      setProfileEmail(userAccount.email);
                      setIsEditing(false);
                    }}
                    className="flex-1 py-1 px-2.5 bg-zinc-900 text-zinc-400 rounded hover:text-white cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Professional Portfolio self register box - visible ONLY for professional account type */}
          {userAccount.type === "professionnel" && (
            <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-850 space-y-4" id="portfolio-register-card">
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase text-[#e15252] tracking-wider block font-black">FORMULAIRE REPERTOIRE</span>
                <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-500 animate-pulse" /> S'inscrire au Répertoire Pro
                </h3>
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed font-sans font-light">
                Complétez votre fiche pour apparaître aussitôt sur le marketplace des talents de Côte d'Ivoire :
              </p>

              <form onSubmit={handleSaveTalentProfile} className="space-y-3 font-sans text-xs">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Guitre / Spécialisation</label>
                  <select 
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-zinc-300 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                     <option>Acteur</option>
                     <option>Réalisateur</option>
                     <option>Scénariste</option>
                     <option>Directeur de Photo</option>
                     <option>Ingénieur du Son</option>
                     <option>Monteur</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Années d'exercice professionnel</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={40}
                    value={yearsExp}
                    onChange={(e) => setYearsExp(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-white rounded focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Présentation courte ou biographie d'artiste</label>
                  <textarea
                    required
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                    placeholder="Lauréat INSAAC, j'ai joué dans plusieurs feuilletons ivoiriens..."
                    rows={2}
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-white rounded focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Compétences majeures (virgule de séparation)</label>
                  <input
                    type="text"
                    required
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    placeholder="Ex: Cadrage, Improvisation, Bilingue"
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-white rounded focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Référence #1 (Projet clé réalisé/joué)</label>
                  <input
                    type="text"
                    value={portfolio1}
                    onChange={(e) => setPortfolio1(e.target.value)}
                    placeholder="Ex: Le Pari Ivoirien"
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-white rounded focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block">Référence #2 (Projet clé réalisé/joué)</label>
                  <input
                    type="text"
                    value={portfolio2}
                    onChange={(e) => setPortfolio2(e.target.value)}
                    placeholder="Ex: Ma Famille Légendaire"
                    className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-805 text-xs text-white rounded focus:outline-none"
                  />
                </div>

                {profileSavedMsg && (
                  <div className="bg-emerald-500/10 text-emerald-400 font-mono text-[10px] p-2.5 rounded border border-emerald-500/20 text-center font-bold">
                    ✓ Carte artistique enregistrée et agréée dans l'Annuaire Pro !
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 font-extrabold uppercase text-xs tracking-widest text-black transition-all cursor-pointer"
                >
                  Publier ma fiche d'artiste éburnéen
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
