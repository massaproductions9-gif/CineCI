/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { LegalArticle } from "../types";
import { legalArticles } from "../data";
import { 
  Scale, Search, ChevronDown, CheckSquare, FileText, Info, HelpCircle,
  ShieldCheck, Percent, Mail, Phone, MapPin, ChevronRight, Check, Send, Sparkles, Building
} from "lucide-react";

interface LegalTabProps {
  onAskAboutArticle: (articleText: string) => void;
}

export default function LegalTab({ onAskAboutArticle }: LegalTabProps) {
  const [articles, setArticles] = useState<LegalArticle[]>(legalArticles);
  const [activeCategory, setActiveCategory] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>("l1"); // Keep first open by default
  
  // Custom interactive sub-tab selector
  const [subTab, setSubTab] = useState<"textes" | "services" | "confidentialite" | "contact">("textes");

  // Interactive Fee Calculator States
  const [crowdfundAmount, setCrowdfundAmount] = useState<number>(10000000); // 10,000,000 FCFA default
  const [cotisationAmount, setCotisationAmount] = useState<number>(10000); // 10,000 FCFA default

  // Contact Form States
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSujet, setContactSujet] = useState("Information Générale");
  const [contactMessage, setContactMessage] = useState("");
  const [formIsSubmitted, setFormIsSubmitted] = useState(false);

  const categories = ["Tous", "Code du Cinéma", "Droit d'Auteur", "Autorisation de Tournage", "Décrets & Subventions"];

  const filteredArticles = articles.filter((art) => {
    const matchesCat = activeCategory === "Tous" || art.category === activeCategory;
    const matchesSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          art.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          art.contentText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const toggleExpand = (id: string) => {
    setExpandedArticleId(expandedArticleId === id ? null : id);
  };

  const handleAskIA = (art: LegalArticle) => {
    const promptText = `Explique-moi de manière simplifiée cet article du cadre juridique cinématographique ivoirien : \nRéférence: ${art.reference}\nTitre: ${art.title}\nRésumé: ${art.summary}\nTexte officiel: "${art.contentText}"\nQuelles sont les implications pratiques pour une production ?`;
    onAskAboutArticle(promptText);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;
    setFormIsSubmitted(true);
    setTimeout(() => {
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    }, 4000);
  };

  const formatFCFA = (amount: number) => {
    return new Intl.NumberFormat("fr-CI", { style: "currency", currency: "XOF", maximumFractionDigits: 0 })
      .format(amount)
      .replace("XOF", "FCFA");
  };

  return (
    <div className="space-y-8" id="legal-section">
      {/* Introduction banner */}
      <div className="bg-zinc-900/40 border border-zinc-850 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="legal-hero">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Scale className="text-amber-500 w-6 h-6" /> Centre Juridique & Administratif CinéCI
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Accédez en toute transparence au cadre législatif ivoirien, calculez vos frais de commission de service de manière transparente et contactez nos services juridiques agréés.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 font-mono text-[10.5px] rounded-full uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" /> AGRÉÉ PAR L'ÉTAT
        </div>
      </div>

      {/* Sub-navigation selector */}
      <div className="flex border-b border-zinc-900/80 pb-0.5 overflow-x-auto gap-1" id="legal-sub-tabs">
        <button
          onClick={() => setSubTab("textes")}
          className={`px-5 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            subTab === "textes"
              ? "border-amber-500 text-amber-500 bg-zinc-900/10"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Scale className="w-4 h-4" /> Textes & Lois du Cinéma
        </button>

        <button
          onClick={() => setSubTab("services")}
          className={`px-5 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            subTab === "services"
              ? "border-amber-500 text-amber-500 bg-zinc-900/10"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Percent className="w-4 h-4" /> Commissions & Frais
        </button>

        <button
          onClick={() => setSubTab("confidentialite")}
          className={`px-5 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            subTab === "confidentialite"
              ? "border-amber-500 text-amber-500 bg-zinc-900/10"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Confidentialité (RGPD)
        </button>

        <button
          onClick={() => setSubTab("contact")}
          className={`px-5 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
            subTab === "contact"
              ? "border-amber-500 text-amber-500 bg-zinc-900/10"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Mail className="w-4 h-4" /> Secrétariat & Contact
        </button>
      </div>

      {/* Tab 1: TEXTES DE LOI ET RÉPERTOIRE */}
      {subTab === "textes" && (
        <div className="space-y-6">
          {/* Filter Category & Search rows */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between" id="legal-controls">
            <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto pb-1" id="category-filters">
              {categories.map((cat) => (
                <button
                  key={cat}
                  id={`filter-legal-${cat.replace(/\s+/g, "-").toLowerCase()}`}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all whitespace-nowrap ${
                    activeCategory === cat
                      ? "bg-amber-500 text-black border-amber-500 shadow-md animate-pulse-subtle"
                      : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="w-full md:w-80" id="legal-search">
              <input
                type="text"
                id="legal-search-input"
                placeholder="Rechercher une loi, mot-clé, BURIDA..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          </div>

          {/* Accordion List Layout */}
          <div className="space-y-4" id="legal-clause-list">
            {filteredArticles.length === 0 ? (
              <div className="text-center py-12 bg-zinc-900/40 rounded-xl border border-zinc-850 text-zinc-500 font-mono text-xs">
                Aucun article juridique ne correspond à vos critères de recherche.
              </div>
            ) : (
              filteredArticles.map((art) => {
                const isExpanded = expandedArticleId === art.id;

                return (
                  <div
                    key={art.id}
                    id={`legal-article-card-${art.id}`}
                    className={`bg-zinc-950 rounded-xl border transition-all duration-300 ${
                      isExpanded
                        ? "border-amber-500 bg-zinc-950 shadow-md ring-1 ring-amber-500/10"
                        : "border-zinc-800/80 hover:border-zinc-700/60 bg-zinc-950/50"
                    }`}
                  >
                    {/* Header/Toggle row */}
                    <div
                      onClick={() => toggleExpand(art.id)}
                      className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="space-y-1 text-left min-w-0">
                        <div className="flex flex-wrap gap-2 items-center text-[10px] font-mono text-zinc-500">
                          <span className="text-amber-500 font-bold uppercase">{art.category}</span>
                          <span>•</span>
                          <span>{art.reference}</span>
                        </div>
                        <h3 className="font-bold text-sm md:text-base text-white tracking-tight truncate max-w-[280px] xs:max-w-md sm:max-w-xl">
                          {art.title}
                        </h3>
                      </div>

                      <button
                        className={`p-1.5 rounded-lg bg-zinc-900/40 text-zinc-400 group-hover:text-white transition-transform duration-300 ${
                          isExpanded ? "rotate-180 text-amber-500" : ""
                        }`}
                      >
                        <ChevronDown className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    {/* Expanded details container */}
                    {isExpanded && (
                      <div className="px-5 pb-5 pt-1 border-t border-zinc-900 space-y-4 text-xs font-sans">
                        
                        {/* Executive summary block */}
                        <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-lg flex gap-3 text-zinc-400 leading-relaxed font-mono text-[11px]">
                          <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-zinc-200 block text-[10px] uppercase">RÉSUMÉ POUR PRODUCTEURS</span>
                            {art.summary}
                          </div>
                        </div>

                        {/* Official paragraph text */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono block uppercase font-bold text-zinc-500">Texte Législatif Officiel</span>
                          <p className="bg-zinc-950 p-4 rounded-lg border border-zinc-900/60 text-zinc-300 leading-relaxed italic text-[12px] md:text-[13px] border-l-2 border-l-amber-500 whitespace-pre-line">
                            "{art.contentText}"
                          </p>
                        </div>

                        {/* Direct Chatbot Bridge connector */}
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={() => handleAskIA(art)}
                            id={`ask-legal-ia-btn-${art.id}`}
                            className="px-4.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-850 hover:text-white text-zinc-300 font-semibold font-mono text-[10.5px] border border-zinc-800 transition-all flex items-center gap-1.5"
                          >
                            <HelpCircle className="w-3.5 h-3.5 text-amber-500" /> Poser une question à l'IA sur cet article
                          </button>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 2: COMMISSIONS & FRAIS TRANSACTIONNELS (10% & 1%) */}
      {subTab === "services" && (
        <div className="space-y-8 animate-fade-in" id="services-fees-panel">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 10% Campaign commission Card */}
            <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-mono rounded-full font-bold uppercase">
                    CROWDFUNDING
                  </span>
                  <div className="text-3xl font-extrabold text-amber-500 font-mono">10%</div>
                </div>
                <h3 className="text-lg font-bold text-white">Commission de Succès sur Financement</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Conformément au protocole de régulation de CinéCI, des frais de service de <strong className="text-white text-semibold">10% hors taxes</strong> sont prélevés uniquement sur les campagnes de financement participatif ayant atteint ou dépassé leur objectif. 
                </p>
                <div className="bg-zinc-900/30 p-3 rounded-xl border border-zinc-900 text-xs text-zinc-500 space-y-1">
                  <div className="flex justify-between">
                    <span>90% Reversés :</span>
                    <strong className="text-emerald-400">Production direct du film</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>10% Prélevés :</span>
                    <strong className="text-amber-500">Administration technique et FONSIC</strong>
                  </div>
                </div>
              </div>

              {/* Interactive Calculator for Projects */}
              <div className="mt-6 pt-6 border-t border-zinc-900/60 space-y-4">
                <h4 className="text-xs uppercase tracking-widest text-[#888] font-mono leading-none flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Simulateur de Levée de Fonds
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-zinc-500">Budget Ciblé :</span>
                    <strong className="text-white">{formatFCFA(crowdfundAmount)}</strong>
                  </div>
                  <input
                    type="range"
                    min={1000000}
                    max={50000000}
                    step={1000000}
                    value={crowdfundAmount}
                    onChange={(e) => setCrowdfundAmount(Number(e.target.value))}
                    className="w-full accent-amber-500 rounded-lg appearance-none bg-zinc-900 h-1.5 cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-900 text-center">
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-mono">PART COMPAGNIE (90%)</span>
                    <strong className="text-emerald-400 font-mono text-sm">{formatFCFA(crowdfundAmount * 0.90)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-mono">COMMISSION CLIENT (10%)</span>
                    <strong className="text-amber-500 font-mono text-sm">{formatFCFA(crowdfundAmount * 0.10)}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 1% Subscription service fee Card */}
            <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="px-3 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-mono rounded-full font-bold uppercase">
                    ABONNEMENT ET COTISATION
                  </span>
                  <div className="text-3xl font-extrabold text-sky-400 font-mono">1%</div>
                </div>
                <h3 className="text-lg font-bold text-white">Service de Cotisation Mensuelle</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Afin de developper durablement le réseau en Côte d'Ivoire, une redevance administrative de <strong className="text-white">1%</strong> est appliquée sur chaque cotisation mensuelle des membres VIP et abonnés. Ces prélèvements subventionnent le maintien opérationnel des serveurs VOD.
                </p>
                <div className="bg-zinc-900/30 p-3 rounded-xl border border-zinc-900 text-xs text-zinc-500 space-y-1">
                  <div className="flex justify-between">
                    <span>99% Reversés :</span>
                    <strong className="text-emerald-400">Pool d'acquisition et BURIDA</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>1% Prélevés :</span>
                    <strong className="text-sky-400">Traitement financier d'Abidjan</strong>
                  </div>
                </div>
              </div>

              {/* Interactive Calculator for Subscription */}
              <div className="mt-6 pt-6 border-t border-zinc-900/60 space-y-4">
                <h4 className="text-xs uppercase tracking-widest text-[#888] font-mono leading-none flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Simulateur de Micro-Cotisation
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-zinc-500">Montant Mensuel de l'Abonnement :</span>
                    <strong className="text-white">{formatFCFA(cotisationAmount)}</strong>
                  </div>
                  <div className="flex gap-2">
                    {[2000, 5000, 10000, 25000].map((val) => (
                      <button
                        key={val}
                        onClick={() => setCotisationAmount(val)}
                        className={`flex-1 py-1 px-2 rounded font-mono text-xs border transition-all ${
                          cotisationAmount === val
                            ? "bg-sky-500 text-black border-sky-500"
                            : "bg-zinc-900 text-zinc-400 border-zinc-850 hover:border-zinc-750"
                        }`}
                      >
                        {formatFCFA(val).split(",")[0]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 bg-zinc-900/50 p-4 rounded-xl border border-zinc-900 text-center">
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-mono">RELIQUAT PRODUIT (99%)</span>
                    <strong className="text-emerald-400 font-mono text-sm">{formatFCFA(cotisationAmount * 0.99)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-mono">FRAIS DE SERVICE (1%)</span>
                    <strong className="text-sky-450 font-mono text-sm">{formatFCFA(cotisationAmount * 0.01)}</strong>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Legal statement on Commissions */}
          <div className="p-5 bg-zinc-900/20 rounded-xl border border-zinc-900 space-y-2">
            <h4 className="text-xs font-extrabold uppercase text-white tracking-widest font-mono">Répartition Solidaire et Citoyenne</h4>
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              Les sommes retenues sous forme de frais de service (10% et 1%) permettent à CinéCI de ne dépendre d'aucune banque commerciale étrangère et de garantir l'absence totale de publicité intrusive sur son espace de diffusion VOD Vénérable. 50% de ces frais sont directement reversés dans les bourses de soutien destinées aux étudiants en cinéma de l'INSAAC d'Abidjan.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: POLITIQUE DE CONFIDENTIALITÉ (RGPD / ARTCI) */}
      {subTab === "confidentialite" && (
        <div className="space-y-6 animate-fade-in" id="confidentialite-panel">
          {/* Main Container */}
          <div className="bg-zinc-950 p-6 md:p-8 rounded-2xl border border-zinc-900 space-y-6">
            
            {/* Main Header */}
            <div className="border-b border-zinc-900 pb-5 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-amber-500 w-5 h-5 animate-pulse" />
                <h3 className="text-lg font-bold text-white uppercase tracking-wider font-mono">
                  Conditions, Confidentialité & Charte des Abonnements
                </h3>
              </div>
              <p className="text-xs text-zinc-500 font-sans max-w-2xl leading-relaxed">
                Retrouvez ci-dessous la documentation réglementaire relative à la plateforme nationale CinéCI, conforme aux directives de l'ARTCI, du Ministère de la Culture et du cadre fiscal de l'UEMOA.
              </p>
            </div>

            {/* Grid structure of four official documents */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Document 1: Conditions Générales d'Utilisation */}
              <div className="bg-[#0b0b0b] border border-zinc-900 hover:border-zinc-800 p-5 rounded-xl space-y-3 transition-all">
                <div className="flex items-center gap-2 text-amber-500">
                  <FileText className="w-4 h-4" />
                  <h4 className="text-xs font-black uppercase tracking-wider font-mono">1. Conditions Générales d'Utilisation (CGU)</h4>
                </div>
                <div className="text-[11.5px] text-zinc-400 space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-white">Accès au Répertoire :</strong> L'accès comme spectateur est libre. L'inscription en tant que professionnel requiert une certification d'identité ou un certificat de l'INSAAC / carte de producteur délivrée par Côte d'Ivoire Cinema.
                  </p>
                  <p>
                    <strong className="text-white">Propriété des Contenus :</strong> Les comédiens restent propriétaires de leur droit à l'image et de leurs CV vidéos. Toute exploitation commerciale non consentie est passible de sanctions conformément aux règles du droit commun.
                  </p>
                  <p>
                    <strong className="text-white">Modération du Forum :</strong> Tout propos injurieux, diffamatoire ou enfreignant le Code Pénal ivoirien entraînera le bannissement immédiat de l'adresse IP et une transmission aux autorités de régulation numérique.
                  </p>
                </div>
              </div>

              {/* Document 2: Politique de Confidentialité */}
              <div className="bg-[#0b0b0b] border border-zinc-900 hover:border-zinc-800 p-5 rounded-xl space-y-3 transition-all">
                <div className="flex items-center gap-2 text-sky-400">
                  <ShieldCheck className="w-4 h-4" />
                  <h4 className="text-xs font-black uppercase tracking-wider font-mono">2. Confidentialité & ARTCI (RGPD)</h4>
                </div>
                <div className="text-[11.5px] text-zinc-400 space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-white font-semibold">Zéro Vente Commerciale :</strong> CinéCI s'engage formellement auprès de l'ARTCI à ne jamais échanger, louer ou commercialiser vos adresses de courrier ou portefeuilles de talents à des tiers.
                  </p>
                  <p>
                    <strong className="text-white font-semibold">Chiffrement des Messageries :</strong> Les offres de contrat de tournage formulées entre chargés de casting et talents du cinéma ivoirien font l'objet d'un chiffrement militaire AES-256 de bout en bout.
                  </p>
                  <p>
                    <strong className="text-white font-semibold">Délai Limite de Rétention :</strong> Les historiques de visionnage, d'accès et de réservations de billets sont effacés de manière définitive après une période continue d'un an d'inactivité du compte.
                  </p>
                </div>
              </div>

              {/* Document 3: Chartes d'Abonnement et Club Adhérent */}
              <div className="bg-[#0b0b0b] border border-zinc-900 hover:border-zinc-800 p-5 rounded-xl space-y-3 transition-all">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Building className="w-4 h-4" />
                  <h4 className="text-xs font-black uppercase tracking-wider font-mono">3. Abonnements & Club Adhérent VIP</h4>
                </div>
                <div className="text-[11.5px] text-zinc-400 space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-white">Droits Premium :</strong> L'adhésion au CinéCI Club Adhérent (5 000 FCFA) donne un droit d'accès prioritaire illimité à l'intégralité du catalogue SVOD ivoirien sans restriction de bande passante géographique.
                  </p>
                  <p>
                    <strong className="text-white">Validation du Statut :</strong> Les adhésions sont strictement nominatives et rattachées à votre compte utilisateur. Elles garantissent un soutien direct à l'industrie nationale via les redevances reversées au BURIDA.
                  </p>
                  <p>
                    <strong className="text-white">Reconduction & Résiliation :</strong> L'adhésion s'effectue par paiement manuel sécurisé à chaque échéance mensuelle. Aucun prélèvement automatique abusif ou imprévu n'est pratiqué de manière cachée.
                  </p>
                </div>
              </div>

              {/* Document 4: Crowdfunding & Billetterie de Salles */}
              <div className="bg-[#0b0b0b] border border-zinc-900 hover:border-zinc-800 p-5 rounded-xl space-y-3 transition-all">
                <div className="flex items-center gap-2 text-amber-500">
                  <CheckSquare className="w-4 h-4" />
                  <h4 className="text-xs font-black uppercase tracking-wider font-mono">4. Billetterie de Salles & Crowdfunding</h4>
                </div>
                <div className="text-[11.5px] text-zinc-400 space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-white">Commissions de Billetterie :</strong> Majestic et autres réseaux déduisent des frais techniques administratifs à hauteur de 1% par réservation. Les tickets numériques générés portent des codes QR certifiés infalsifiables.
                  </p>
                  <p>
                    <strong className="text-white">Politique de Financement :</strong> Les dons ou financements participatifs versés aux équipes de réalisation d'œuvres éditées par CinéCI sont soumis à une commission de 10% destinée au FONSIC et à la maintenance.
                  </p>
                  <p>
                    <strong className="text-white">Remboursement des Billets :</strong> En cas d'annulation de projection physique, d'avant-première ou de festival, Majestic s'engage au remboursement intégral du ticket sous 72h via Mobile Money d'origine.
                  </p>
                </div>
              </div>

            </div>

            {/* Unified UEMOA framework footer card */}
            <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 text-xs text-zinc-400 space-y-2 font-mono">
              <span className="font-extrabold text-[#f5f5f5] block uppercase tracking-wider text-[10px]">ORGANISATION ET SÉCURISATION INTERBANCAIRE</span>
              <p className="text-[11px] leading-relaxed text-zinc-500">
                La plateforme CinéCI utilise les protocoles sécurisés de dernière génération interfacés par l'API nationale de paiement. Toutes les transactions (Orange, MTN, Wave, Moov, Visa) subissent un double contrôle OTP et conformité 3D Secure. La sécurité de vos fonds et la légalité de vos soutiens fiscaux sont supervisées par Côte d'Ivoire Cinema.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* Tab 4: SECRÉTARIAT ET CONTACTS */}
      {subTab === "contact" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in" id="contact-tab-panel">
          
          {/* Contacts info: Left 5 columns */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900 space-y-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building className="text-amber-500 w-5 h-5" /> Nos Bureaux Officiels
              </h3>

              <div className="space-y-4 text-xs font-mono text-zinc-300">
                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Siège Ministériel :</strong>
                    Cité Administrative, Tour C, 19ème Étage<br/>
                    Abidjan - Plateau, Côte d'Ivoire
                  </div>
                </div>

                <div className="flex gap-3">
                  <Phone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Soutien Téléphonique :</strong>
                    +225 27 20 21 84 93<br/>
                    (Lundi au Vendredi: 08h00 - 16h30)
                  </div>
                </div>

                <div className="flex gap-3">
                  <Mail className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block">Cellule Juridique Directe :</strong>
                    juridique@cineci.ci / secretariat@cine.ci
                  </div>
                </div>
              </div>

              {/* Verified Badge */}
              <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-900 flex gap-3 text-xs text-zinc-400">
                <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5 animate-pulse" />
                <span>
                  Réponse moyenne constatée des services administratifs et de délivrance d'autorisation de tournage : <strong className="text-white font-semibold">48 heures</strong>.
                </span>
              </div>
            </div>
          </div>

          {/* Contact form: Right 7 columns */}
          <div className="md:col-span-7">
            <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900">
              <h3 className="text-base font-bold text-white mb-1">
                Soumettre un Mémoire ou une Plainte
              </h3>
              <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
                Utilisez ce portail officiel crypté pour correspondre avec nos secrétaires culturels ou solliciter un avis de conformité.
              </p>

              {formIsSubmitted ? (
                <div className="py-12 px-4 text-center space-y-3 bg-zinc-900/30 rounded-xl border border-zinc-900">
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center justify-center rounded-full mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">Soumission Réussie !</h4>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                    Votre message a été transmis avec succès aux greffes de l'Office National du Cinéma de Côte d'Ivoire. Un reçu crypté vous a été envoyé au courriel indiqué.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Nom Complet</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Ex : Koffi Kouassi Albert"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Adresse Courriel</label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="Ex : albert@gmail.com"
                        className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Objet de la Demande</label>
                    <select
                      value={contactSujet}
                      onChange={(e) => setContactSujet(e.target.value)}
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="Information Générale">Demande d'information générale</option>
                      <option value="Arbitrage">Demande d'arbitrage de contrat d'acteur</option>
                      <option value="Commissions">Questions relatives aux 10% / 1% de frais</option>
                      <option value="Subvention">Éligibilité au FONSIC</option>
                      <option value="Plainte">Signalement de fraude ou atteinte aux droits d'auteur</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Contenu du Message</label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Décrivez votre requête ou litige en citant vos numéros d'agrément BURIDA..."
                      className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase text-xs tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Transmettre mon dossier sécurisé
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom info note */}
      <div className="bg-zinc-900/20 p-4 rounded-xl border border-zinc-900 text-[10.5px] text-zinc-500 flex gap-2 font-mono">
        <CheckSquare className="w-5 h-5 text-zinc-650 shrink-0" />
        <span>
          Avertissement: Les présents textes sont des vulgarisations synthétiques des lois en vigueur validées par Côte d'Ivoire Cinema. Pour toute démarche de signature contractuelle, référez-vous au pôle d'arbitrage CinéCI accessible via l'onglet Assistant IA.
        </span>
      </div>
    </div>
  );
}
