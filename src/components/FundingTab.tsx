/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CrowdfundProject } from "../types";
import { initialProjects } from "../data";
import { Coins, Flame, Calendar, Users, Percent, ShieldCheck, Heart, Sparkles, AlertCircle, X, ChevronDown, Check } from "lucide-react";

interface FundingTabProps {
  onInvest: (projectId: string, amount: number) => void;
  onTriggerPayment?: (amount: number, title: string, type: "streaming" | "funding" | "ticketing", onSuccess: () => void) => void;
}

export default function FundingTab({ onInvest, onTriggerPayment }: FundingTabProps) {
  const [projects, setProjects] = useState<CrowdfundProject[]>(initialProjects);
  const [selectedProject, setSelectedProject] = useState<CrowdfundProject | null>(null);
  const [fundingAmount, setFundingAmount] = useState<number>(50000);
  const [donorName, setDonorName] = useState<string>("");
  const [showInvoice, setShowInvoice] = useState<boolean>(false);

  const formatFCFA = (amount: number) => {
    return new Intl.NumberFormat("fr-CI", { style: "currency", currency: "XOF" })
      .format(amount)
      .replace("XOF", "FCFA");
  };

  const handleSelectProject = (project: CrowdfundProject) => {
    setSelectedProject(project);
    setShowInvoice(false);
  };

  const handleFundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || fundingAmount <= 0) return;

    if (onTriggerPayment) {
      onTriggerPayment(
        fundingAmount,
        `Financement de Projet: ${selectedProject.title}`,
        "funding",
        () => {
          // Process updates on payment authorization success 
          const updatedProjects = projects.map((proj) => {
            if (proj.id === selectedProject.id) {
              return {
                ...proj,
                raisedAmount: proj.raisedAmount + fundingAmount,
                backersCount: proj.backersCount + 1,
              };
            }
            return proj;
          });

          setProjects(updatedProjects);
          onInvest(selectedProject.id, fundingAmount);
          setShowInvoice(true);
        }
      );
    } else {
      // Direct local state fallback if payment system bypassed
      const updatedProjects = projects.map((proj) => {
        if (proj.id === selectedProject.id) {
          return {
            ...proj,
            raisedAmount: proj.raisedAmount + fundingAmount,
            backersCount: proj.backersCount + 1,
          };
        }
        return proj;
      });

      setProjects(updatedProjects);
      onInvest(selectedProject.id, fundingAmount);
      setShowInvoice(true);
    }
  };

  // Determine which perk matches the input support level
  const getSelectedPerk = (project: CrowdfundProject, amount: number) => {
    // Sort perks ascending and find the highest that fits the budget amount
    const eligiblePerks = [...project.perks].sort((a,b) => b.minAmount - a.minAmount);
    const perk = eligiblePerks.find(p => amount >= p.minAmount);
    return perk || null;
  };

  return (
    <div className="space-y-12" id="funding-section">
      {/* Dynamic Jumbotron */}
      <div 
        className="relative rounded-none p-6 md:p-10 border border-white/10 shadow-xl bg-white/[0.02]"
        id="funding-hero"
      >
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-none text-[9.5px] font-mono text-amber-500 font-bold tracking-widest-editorial uppercase">
            <Coins className="w-4 h-4" /> COOPÉRATIVE DE FINANCEMENT PARTENAIRE
          </div>
          <h2 className="text-3xl md:text-5xl font-serif italic font-light text-white tracking-wide leading-tight">
            Financez en Direct Le Cinéma Ivoirien
          </h2>
          <p className="text-xs md:text-sm text-white/60 leading-relaxed font-sans font-light">
            Le crowdfunding brise la barrière financière de l'écosystème éburnéen. De la diaspora d’Europe aux mécènes de Cocody, investissez dès <span className="text-amber-500 font-bold">5 000 FCFA</span> dans des œuvres historiques et recevez des récompenses exclusives, des crédits au générique de fin et des invitations VIP.
          </p>
        </div>
      </div>

      {/* Main Container: Project Grid + Active Detail view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Film Project list */}
        <div className="lg:col-span-7 space-y-6" id="projects-grid">
          <h3 className="text-xs uppercase tracking-widest-editorial text-white/50 flex items-center gap-2 font-mono">
            <Flame className="text-amber-500 w-4 h-4" /> Campagnes Populaires en Cours
          </h3>

          <div className="space-y-6">
            {projects.map((project) => {
              const progressPercentage = Math.min(100, Math.round((project.raisedAmount / project.targetAmount) * 100));
              const isCurrentlySelected = selectedProject?.id === project.id;

              return (
                <div
                  key={project.id}
                  id={`fund-project-${project.id}`}
                  className={`bg-transparent hover:bg-white/[0.02] rounded-none border transition-all duration-300 p-6 ${
                    isCurrentlySelected
                      ? "border-amber-500 bg-white/[0.03] ring-1 ring-amber-500/10"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Cover Mini */}
                    <div className="w-full md:w-36 h-28 rounded-none overflow-hidden shrink-0 bg-[#0c0c0c] relative border border-white/5">
                      <img src={project.cover} alt={project.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center font-mono font-bold text-[10.5px] text-amber-500 tracking-wider">
                        {progressPercentage}% FINANCÉ
                      </div>
                    </div>

                    {/* Meta stats info */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <h4 className="font-serif italic text-xl text-white group-hover:text-amber-500 transition-all">
                          {project.title}
                        </h4>
                        <div className="text-[10px] text-white/30 font-mono mt-1 uppercase tracking-wider">
                          Réal: <span className="text-white/60 font-bold">{project.director}</span>
                        </div>
                      </div>

                      {/* Progress Bar Container */}
                      <div className="space-y-2 font-mono text-xs">
                        <div className="flex justify-between items-center text-[9px] tracking-wider uppercase">
                          <span className="text-amber-500 font-bold">{formatFCFA(project.raisedAmount)} collectés</span>
                          <span className="text-white/40">Cible: {formatFCFA(project.targetAmount)}</span>
                        </div>
                        <div className="h-1 w-full bg-white/5 rounded-none overflow-hidden">
                          <div 
                            className="h-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Footer values of project card */}
                      <div className="flex flex-wrap items-center justify-between gap-y-3 pt-2">
                        <div className="flex items-center gap-4 text-white/40 text-[9.5px] font-mono uppercase tracking-wider">
                          <span className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-amber-500" /> {project.backersCount} Soutiens
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> Échéance: {project.deadline}
                          </span>
                        </div>
                        <button
                          onClick={() => handleSelectProject(project)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-mono font-bold uppercase text-[10px] tracking-widest rounded-none transition-colors"
                        >
                          Dossier & Soutien
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Active detail review / invest form */}
        <div className="lg:col-span-5" id="project-detail-panel">
          {selectedProject ? (
            <div className="bg-[#0b0b0b] rounded-none border border-white/10 p-6 md:p-8 space-y-6 sticky top-4">
              
              {/* Header profile */}
              <div className="space-y-1">
                <span className="text-[8.5px] font-mono tracking-widest-editorial text-amber-500 block uppercase">DOSSIER INTERACTIF</span>
                <h3 className="text-2xl font-serif italic text-white tracking-wide mt-1">{selectedProject.title}</h3>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Réalisateur : <span className="text-amber-500 font-bold font-sans">{selectedProject.director}</span></p>
              </div>

              {/* Synopsis */}
              <div className="space-y-2 border-t border-white/10 pt-4">
                <h4 className="text-[9.5px] font-mono tracking-widest uppercase text-white/45">Synopsis Officiel</h4>
                <p className="text-xs text-white/70 leading-relaxed font-sans font-light">
                  {selectedProject.synopsis}
                </p>
              </div>

              {/* Budget Allocation Breakdown */}
              <div className="space-y-2">
                <h4 className="text-[9.5px] font-mono tracking-widest uppercase text-white/45">Allocation du Budget</h4>
                <div className="bg-white/5 border border-white/10 rounded-none p-4 space-y-2 font-mono text-[10px] tracking-wider uppercase">
                  {selectedProject.budgetBreakdown.map((row, idx) => (
                    <div key={idx} className="flex justify-between items-center text-white/80 py-0.5 border-b border-white/5 last:border-b-0">
                      <span className="text-white/40 truncate max-w-[180px]">{row.item}</span>
                      <span className="font-bold text-amber-500">{formatFCFA(row.cost)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contributor perks selector box */}
              <div className="space-y-2">
                <h4 className="text-[9.5px] font-mono tracking-widest uppercase text-white/45 font-mono">Privilèges Contributeurs</h4>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {selectedProject.perks.map((perk, index) => {
                    const isSelected = fundingAmount === perk.minAmount;
                    return (
                      <div 
                        key={index} 
                        className={`p-3 space-y-2 border transition-all ${
                          isSelected 
                            ? "bg-amber-500/5 border-amber-500" 
                            : "bg-transparent border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-[11px] text-white flex items-center gap-1 font-mono tracking-wider uppercase">
                            <Sparkles className="w-3 h-3 text-amber-500 shrink-0" /> {perk.levelName}
                          </span>
                          <span className="text-[9px] font-mono font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 border border-amber-500/10">
                            + {formatFCFA(perk.minAmount)}
                          </span>
                        </div>
                        <p className="text-[10px] text-white/50 leading-relaxed font-sans">
                          {perk.description}
                        </p>
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setFundingAmount(perk.minAmount)}
                            className={`px-3 py-1 font-mono uppercase text-[9px] font-bold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-amber-500 text-black border border-amber-500 shadow-md"
                                : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:text-white hover:border-zinc-700"
                            }`}
                          >
                            {isSelected ? "Sélectionné ✔" : "Confirmer ce palier"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Interactive payment form */}
              {!showInvoice ? (
                <form onSubmit={handleFundSubmit} className="pt-4 border-t border-white/10 space-y-4" id="funding-checkout-form">
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-mono text-white/40 tracking-widest block uppercase">Identité du Soutien / de l'Institution</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Amadou Bakayoko"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-none text-xs text-white placeholder-white/25 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-mono text-white/40 tracking-widest block uppercase">Montant du versement (FCFA)</label>
                      <input
                        type="number"
                        min="5000"
                        step="5000"
                        required
                        value={fundingAmount}
                        onChange={(e) => setFundingAmount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-none text-xs font-mono font-bold text-amber-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                      />
                    </div>
                  </div>

                  {/* Calculated unlocked perk indicator */}
                  {fundingAmount >= 5000 && (
                    <div className="bg-amber-500/5 rounded-none border border-amber-500/20 p-3 flex items-center gap-2 text-[10.5px]">
                      <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="text-white/60">
                        Niveau débloqué :{" "}
                        <span className="text-amber-500 font-bold font-mono tracking-wider">
                          {getSelectedPerk(selectedProject, fundingAmount)?.levelName || "Spectateur Associé"}
                        </span>
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 active:scale-97 text-black font-mono font-bold uppercase tracking-widest text-xs rounded-none transition-all flex items-center justify-center gap-2"
                  >
                    Confirmer le financement
                  </button>
                </form>
              ) : (
                <div className="pt-4 border-t border-white/10 text-center space-y-4" id="funding-receipt-box">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6 text-emerald-500" />
                  </div>
                  <h4 className="text-sm font-bold uppercase font-mono tracking-widest text-[#f5f5f5]">Financement Confirmé</h4>
                  <p className="text-xs text-white/60 leading-relaxed max-w-xs mx-auto">
                    Le versement au titre de contribution au projet <span className="text-white font-bold">"{selectedProject.title}"</span> a été validé au montant de <span className="text-amber-500 font-bold">{formatFCFA(fundingAmount)}</span>.
                  </p>
                  <button
                    onClick={() => setShowInvoice(false)}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white/50 hover:text-white rounded-none border border-white/15 text-[9px] font-mono uppercase tracking-widest-editorial transition-all"
                  >
                    Confirmer et Retourner
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-white/5 rounded-none border border-dashed border-white/10 p-12 text-center text-white/40 font-mono text-xs space-y-2 mt-4 max-w-sm mx-auto">
              <AlertCircle className="w-6 h-6 text-white/30 mx-auto" />
              <div className="uppercase tracking-widest">Aucune œuvre sélectionnée</div>
              <p className="text-[10px] text-white/30 font-light lowercase leading-relaxed">
                Veuillez sélectionner un dossier de production populaire ci-contre pour inspecter son budget participatif.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
