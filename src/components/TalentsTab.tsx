/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { TalentProfile, TalentRole, RecruiterMessage } from "../types";
import { initialTalents } from "../data";
import { User, Search, Briefcase, Mail, CheckCircle2, ChevronRight, Video, FileText, Send, X, ShieldAlert } from "lucide-react";

interface TalentsTabProps {
  onSendMessage: (msg: RecruiterMessage & { talentId: string }) => void;
}

export default function TalentsTab({ onSendMessage }: TalentsTabProps) {
  const [talents, setTalents] = useState<TalentProfile[]>(initialTalents);
  const [selectedRole, setSelectedRole] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState<string>( "");
  const [activeContactTalent, setActiveContactTalent] = useState<TalentProfile | null>(null);
  
  // Recruitment Form state
  const [senderName, setSenderName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [messageText, setMessageText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const roles: (string)[] = ["Tous", "Acteur", "Réalisateur", "Scénariste", "Directeur de Photo"];

  const filteredTalents = talents.filter((talent) => {
    const matchesRole = selectedRole === "Tous" || talent.role === selectedRole;
    const matchesSearch = talent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          talent.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          talent.bio.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const handleOpenContact = (talent: TalentProfile) => {
    setActiveContactTalent(talent);
    setSubmitSuccess(false);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName || !projectName || !messageText) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/talents/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          talentName: activeContactTalent?.name,
          senderName,
          projectName,
          messageText,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSubmitSuccess(true);
        // Dispatch messaging log to profile
        onSendMessage({
          id: Math.random().toString(),
          senderName,
          projectName,
          messageText: `[À l'attention de ${activeContactTalent?.name}] : ${messageText}`,
          dateStr: new Date().toLocaleDateString("fr-FR"),
          talentId: activeContactTalent!.id
        });
        
        // Reset fields
        setProjectName("");
        setMessageText("");
      } else {
        alert(data.error || "Une erreur s'est produite.");
      }
    } catch (err) {
      console.error(err);
      alert("Impossible de contacter le serveur.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8" id="talents-section">
      {/* Banner introduction */}
      <div className="bg-gradient-to-r from-amber-950/20 via-zinc-900 to-zinc-900 border border-zinc-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6" id="talents-hero">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="text-amber-500 w-6 h-6" /> Le Répertoire des Talents Ivoirien
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Mettez en relation immédiate les producteurs en quête d'excellence culturelle avec la nouvelle garde créative de Côte d'Ivoire Cinema.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-4 bg-zinc-950/50 p-4 rounded-xl border border-zinc-900 font-mono text-xs text-zinc-500">
          <div>
            <div className="text-white text-base font-bold text-amber-400">1,240+</div>
            <div>Membres actifs</div>
          </div>
          <div className="h-8 w-[1px] bg-zinc-800" />
          <div>
            <div className="text-white text-base font-bold text-emerald-400">92%</div>
            <div>Taux de réponse</div>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between" id="talents-controls">
        <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto" id="role-filters">
          {roles.map((role) => (
            <button
              key={role}
              id={`filter-role-${role.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => setSelectedRole(role)}
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all whitespace-nowrap ${
                selectedRole === role
                  ? "bg-amber-500 text-black border-amber-500 shadow-md"
                  : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800"
              }`}
            >
              {role}s
            </button>
          ))}
        </div>

        <div className="w-full md:w-80" id="talents-search">
          <input
            type="text"
            id="talent-search-input"
            placeholder="Rechercher par acteur, compétence..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>
      </div>

      {/* Grid of professional talent profiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="talents-list">
        {filteredTalents.map((talent) => (
          <div
            key={talent.id}
            id={`talent-card-${talent.id}`}
            className="bg-zinc-900/30 rounded-xl overflow-hidden border border-zinc-800/80 hover:border-amber-500/20 hover:bg-zinc-900/55 transition-all duration-300 p-6 flex flex-col md:flex-row gap-6"
          >
            {/* Avatar & Experience column */}
            <div className="flex flex-col items-center shrink-0 space-y-3">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-zinc-800">
                <img
                  src={talent.avatar}
                  alt={talent.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {talent.verified && (
                  <span className="absolute bottom-0 right-0 p-1 bg-amber-500 text-black rounded-full border-2 border-zinc-950" title="Profil Vérifié par Côte d'Ivoire Cinema">
                    <CheckCircle2 className="w-4.5 h-4.5 fill-current" />
                  </span>
                )}
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                {talent.role}
              </span>
              <span className="text-xs font-mono text-zinc-500">
                {talent.experienceYears} Ans d'exp.
              </span>
            </div>

            {/* Resume & Details column */}
            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white tracking-tight">{talent.name}</h3>
                  <span className="text-xs font-mono text-zinc-500 hover:text-amber-500 transition-colors cursor-pointer flex items-center">
                    Bio <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {talent.bio}
                </p>

                {/* Skills array badges */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {talent.skills.map((skill, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 text-zinc-300 border border-zinc-800/60">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Portfolio and action footer */}
              <div className="border-t border-zinc-900 pt-3 flex flex-col xs:flex-row gap-3 justify-between items-start xs:items-center">
                <div className="text-[11px] text-zinc-500 font-mono">
                  <span className="text-zinc-600 block text-[9px] uppercase">Dernier Projet :</span>
                  {talent.portfolio[0]?.projectTitle || "N/A"}
                </div>

                <div className="flex gap-2 w-full xs:w-auto">
                  <button
                    onClick={() => handleOpenContact(talent)}
                    id={`contact-btn-${talent.id}`}
                    className="flex-1 xs:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 transition-all text-black font-semibold text-xs rounded-lg"
                  >
                    <Mail className="w-3.5 h-3.5" /> Recruter / Contacter
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recruitment Overlay Form Modal */}
      {activeContactTalent && (
        <div id="contact-overlay-modal" className="fixed inset-0 z-55 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-950 w-full max-w-lg rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl relative" id="contact-form-box">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-900">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src={activeContactTalent.avatar} alt={activeContactTalent.name} referrerPolicy="no-referrer" className="w-[100%] h-[100%] object-cover" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-amber-500">PROPOSITION DE PROJET CINÉCI</span>
                  <h4 className="text-sm font-bold text-white">Contacter {activeContactTalent.name}</h4>
                </div>
              </div>
              <button 
                id="close-contact-modal"
                onClick={() => setActiveContactTalent(null)}
                className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message submission logic rendering */}
            {!submitSuccess ? (
              <form onSubmit={handleContactSubmit} className="p-6 space-y-4" id="talent-form">
                <div className="space-y-1.5">
                  <label htmlFor="talent-form-sender" className="text-xs font-semibold text-zinc-400 block font-mono">
                    Nom de votre structure ou entreprise *
                  </label>
                  <input
                    type="text"
                    id="talent-form-sender"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Ex: Ivoire Production Films, Ministère du 7e Art"
                    className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="talent-form-project" className="text-xs font-semibold text-zinc-400 block font-mono">
                    Titre du Projet Cinématographique *
                  </label>
                  <input
                    type="text"
                    id="talent-form-project"
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Ex: Le Retour du Roi d'Abengourou"
                    className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="talent-form-message" className="text-xs font-semibold text-zinc-400 block font-mono">
                    Description du rôle, scénario ou besoin technique *
                  </label>
                  <textarea
                    id="talent-form-message"
                    required
                    rows={4}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Présentez brièvement le film, le type d'acting/cadre requis, les dates approximatives de tournage, ainsi que les modalités de rémunération..."
                    className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-sm"
                  />
                </div>

                <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-900 text-[11px] text-zinc-500 leading-normal flex gap-2">
                  <ShieldAlert className="w-5 h-5 text-zinc-600 shrink-0 mt-0.5" />
                  <span>
                    Conformément au cadre de Côte d'Ivoire Cinema, votre proposition de recrutement sera tracée sur notre plateforme pour garantir la protection juridique et les barèmes de l'industrie.
                  </span>
                </div>

                <button
                  type="submit"
                  id="submit-contact-btn"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-400 active:scale-98 transition-all text-black font-semibold rounded-lg text-sm decoration-none"
                >
                  <Send className="w-4 h-4" /> {isSubmitting ? "Envoi du dossier en cours..." : "Transmettre la Proposition Professionnelle"}
                </button>
              </form>
            ) : (
              <div className="p-10 text-center space-y-4" id="success-contact-pane">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-lg font-bold text-white">Dossier de Recrutement Transmis !</h4>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  Votre invitation professionnelle pour le film <span className="text-zinc-200">"{projectName}"</span> a été notifiée avec succès à <span className="text-amber-400">{activeContactTalent.name}</span>.
                </p>
                <div className="pt-4 border-t border-zinc-900">
                  <button
                    onClick={() => setActiveContactTalent(null)}
                    className="px-5 py-2 bg-zinc-900 text-zinc-300 font-semibold rounded-lg hover:bg-zinc-800 hover:text-white transition-all text-xs"
                  >
                    Retourner au Marketplace
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
