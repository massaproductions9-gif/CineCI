/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend 
} from "recharts";
import { 
  Sparkles, Bot, Send, BrainCircuit, RefreshCw, BarChart4, 
  HelpCircle, Scale, Coins, Clapperboard, Film, ShieldAlert, Check, Terminal 
} from "lucide-react";

// Local structures for chat bubbles
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

// Visual Industry Mock statistics
const boxOfficeData = [
  { year: "2020", entrées: 450000, fonsic: 800 },
  { year: "2021", entrées: 580000, fonsic: 1200 },
  { year: "2022", entrées: 720000, fonsic: 1500 },
  { year: "2023", entrées: 950000, fonsic: 1800 },
  { year: "2024", entrées: 1200000, fonsic: 2000 },
  { year: "2025", entrées: 1650000, fonsic: 2100 },
  { year: "2026 (Est)", entrées: 2200000, fonsic: 2400 }
];

const genreDistributionData = [
  { name: "Comédie de moeurs", value: 40, color: "#f59e0b" },
  { name: "Drame Social", value: 25, color: "#f43f5e" },
  { name: "Cinéma Historique", value: 15, color: "#10b981" },
  { name: "Courts métrages & Web", value: 20, color: "#3b82f6" }
];

export default function AiTab() {
  const [activeSubTab, setActiveSubTab] = useState<"assistant" | "analytics">("assistant");

  // Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "w1",
      role: "assistant",
      text: "Bonjour ! Je suis l'Assistant IA de CinéCI. 🎬\n\nQue vous soyez cinéaste, investisseur ou passionné, je peux vous aider à décrypter le marché ivoirien, analyser les aspects légaux du BURIDA ou optimiser la structure de vos synopsis.\n\n*Rappel : je suis programmé pour analyser vos synopsis, mais pas pour écrire un scénario créatif à votre place.*"
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isAiStreaming, setIsAiStreaming] = useState(false);
  const [apiErrorMessage, setApiErrorMessage] = useState<string | null>(null);

  // Suggestions chips list
  const samplePrompts = [
    { label: "Critères d'obtention du FONSIC 🇨🇮", prompt: "Quels sont les critères et les démarches pour qu'un projet de long-métrage obtienne l'aide publique du FONSIC en Côte d'Ivoire ?" },
    { label: "Protéger mon scénario au BURIDA ⚖️", prompt: "Comment se déroule le dépôt d'un scénario de film au BURIDA pour protéger mes droits d'auteur en Côte d'Ivoire et quels sont les tarifs ?" },
    { label: "Analyser mon synopsis d'histoire 🎭", prompt: "Voici mon idée : 'Un jeune mécanicien d'Adjamé trouve un sac de bijoux abandonné dans un maquis et décide de financer sa web-série'. Peux-tu analyser la pertinence de ce synopsis et me donner des conseils ?" }
  ];

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll inside chatbot
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isAiStreaming]);

  // Transmit question to server express endpoint
  const sendChatMessage = async (customText?: string) => {
    const textToSend = customText || userInput;
    if (!textToSend.trim()) return;

    if (!customText) {
      setUserInput("");
    }

    const newUserMessage: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: textToSend
    };

    setChatHistory(prev => [...prev, newUserMessage]);
    setIsAiStreaming(true);
    setApiErrorMessage(null);

    try {
      const response = await fetch("/api/gemini/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatHistory, newUserMessage].map(msg => ({
            role: msg.role,
            text: msg.text
          }))
        })
      });

      const data = await response.json();
      
      if (response.ok && data.text) {
        setChatHistory(prev => [...prev, {
          id: Math.random().toString(),
          role: "assistant",
          text: data.text
        }]);
      } else {
        // Explicitly capture backend error (missing API keys, etc.)
        const errorText = data.error || "Une erreur s'est produite lors de la connexion à l'IA.";
        setApiErrorMessage(errorText);
      }
    } catch (err) {
      console.error(err);
      setApiErrorMessage("Une erreur de réseau empêche l'IA de répondre. Veuillez vérifier la connexion serveur.");
    } finally {
      setIsAiStreaming(false);
    }
  };

  // Trigger stat breakdown analytics command in IA assistant
  const handleAskStatsAnalysis = () => {
    setActiveSubTab("assistant");
    const statAnalysisPrompt = "Analyse les statistiques de CinéCI. Le volume des entrées est passé de 450,000 en 2020 à un estimé de 2,200,000 en 2026, avec un budget FONSIC croissant de 800 millions à 2.4 milliards FCFA. De plus, la comédie de moeurs représente 40% des visionnages en streaming. Que révèlent ces données sur les opportunités de rentabilité pour des producteurs ?";
    sendChatMessage(statAnalysisPrompt);
  };

  return (
    <div className="space-y-12" id="ai-hub-section">
      
      {/* Subtab navigation */}
      <div className="flex border-b border-white/10" id="ai-sub-navigation">
        <button
          onClick={() => setActiveSubTab("assistant")}
          id="tab-ai-assistant"
          className={`px-6 py-4 text-xs font-mono font-bold uppercase tracking-widest-editorial border-b-2 transition-all flex items-center gap-2 rounded-none ${
            activeSubTab === "assistant"
              ? "border-amber-500 text-amber-500 bg-white/[0.02]"
              : "border-transparent text-white/40 hover:text-white"
          }`}
        >
          <Bot className="w-4 h-4 text-current" /> Conseiller IA CinéCI
        </button>
        <button
          onClick={() => setActiveSubTab("analytics")}
          id="tab-ai-analytics"
          className={`px-6 py-4 text-xs font-mono font-bold uppercase tracking-widest-editorial border-b-2 transition-all flex items-center gap-2 rounded-none ${
            activeSubTab === "analytics"
              ? "border-amber-500 text-amber-500 bg-white/[0.02]"
              : "border-transparent text-white/40 hover:text-white"
          }`}
        >
          <BarChart4 className="w-4 h-4 text-current" /> Analyses & KPIs Secteur 🇨🇮
        </button>
      </div>

      {activeSubTab === "assistant" ? (
        /* PANE A: CHATBOT COMPANIOn (Converse with server-side proxy) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="ai-chatbot-hub">
          
          {/* Left panel: Suggestion prompts & guidelines */}
          <div className="lg:col-span-4 space-y-6" id="ai-sidebar-chips">
            <div className="bg-[#0b0b0b] rounded-none border border-white/10 p-5 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase font-mono tracking-widest-editorial flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-amber-500" /> Sujets d'Audit IA
              </h3>
              <p className="text-[10px] text-white/40 font-sans font-light leading-relaxed uppercase tracking-wider">
                Sélectionnez un axe légal, budgétaire ou artistique pour interroger l'assistant :
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                {samplePrompts.map((el, i) => (
                  <button
                    key={i}
                    onClick={() => sendChatMessage(el.prompt)}
                    className="w-full text-left p-3.5 rounded-none bg-white/[0.01] hover:bg-white/[0.04] border border-white/10 hover:border-amber-500/45 text-[10.5px] text-[#ccc] hover:text-white transition-all font-mono leading-relaxed"
                  >
                    {el.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Constraints indicator */}
            <div className="bg-transparent border border-dashed border-white/10 rounded-none p-5 space-y-3 text-[10px] text-white/40 font-sans font-light">
              <span className="font-bold text-amber-500 font-mono text-[9px] tracking-widest block uppercase">Charte de Modération</span>
              <p className="leading-relaxed">
                Afin de préserver la souveraineté intellectuelle des créateurs ivoiriens, CinéCI IA n'intervient pas dans la rédaction de scénarios entiers. Posez des questions analytiques, administratives ou d'audit de barème.
              </p>
            </div>
          </div>

          {/* Right panel: Chat messages layout */}
          <div className="lg:col-span-8 flex flex-col h-[520px] bg-[#090909] rounded-none border border-white/10 overflow-hidden" id="chatbot-frame">
            
            {/* Top status bar */}
            <div className="px-5 py-4 bg-[#0e0e0e] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-[10.5px]">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-bold text-[#eee] font-mono uppercase tracking-widest-editorial">Auditeur CinéCI Core</span>
              </div>
              <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest">Conseil Digital</span>
            </div>

            {/* Chat Body Bubble block */}
            <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-4" id="chat-messages-container">
              {chatHistory.map((item) => {
                const isModel = item.role === "assistant";
                return (
                  <div
                    key={item.id}
                    className={`flex ${isModel ? "justify-start" : "justify-end"}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-none px-4 py-3 text-xs leading-relaxed space-y-2 ${
                        isModel 
                          ? "bg-white/5 text-[#ddd] border border-white/10 font-sans font-light" 
                          : "bg-amber-500 text-black font-semibold text-zinc-950 font-mono uppercase tracking-wide"
                      }`}
                    >
                      <div className="whitespace-pre-line leading-relaxed">
                        {item.text}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Waiting Indicator state */}
              {isAiStreaming && (
                <div className="flex justify-start">
                  <div className="bg-white/5 rounded-none px-4 py-3 border border-white/10 text-[#888] text-[10px] font-mono uppercase tracking-widest flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    CinéCI analyse les documents...
                  </div>
                </div>
              )}

              {/* Server Exception alert display (Missing API key, etc.) */}
              {apiErrorMessage && (
                <div className="p-4 bg-amber-500/5 rounded-none border border-amber-500/20 text-xs space-y-3" id="api-key-error-container">
                  <div className="flex gap-2 text-amber-500">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <div className="leading-relaxed">
                      <span className="font-bold block text-[10px] uppercase font-mono tracking-widest">Configuration d'intégration requise</span>
                      {apiErrorMessage}
                    </div>
                  </div>
                  <div className="bg-black/45 p-2.5 rounded-none border border-white/5 font-mono text-[9px] text-[#666] flex gap-1.5 items-center">
                    <Terminal className="w-3.5 h-3.5 text-[#555]" />
                    <span>Intégration d'API Gemini non connectée.</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* User Input actions box */}
            <form 
              onSubmit={(e) => { e.preventDefault(); sendChatMessage(); }}
              className="p-4 bg-[#0e0e0e] border-t border-white/10 flex gap-2.5"
              id="chatbot-input-bar"
            >
              <input
                type="text"
                id="chatbot’s-query-box"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Renseignez votre question de budget ou de production..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 focus:outline-none focus:border-amber-500 text-xs text-white placeholder-white/20 rounded-none font-mono"
              />
              <button
                type="submit"
                id="submit-query-btn"
                disabled={!userInput.trim() || isAiStreaming}
                className={`p-3 rounded-none transition-all ${
                  userInput.trim() && !isAiStreaming
                    ? "bg-amber-500 text-black hover:bg-amber-400 active:scale-95"
                    : "bg-white/5 text-white/20 cursor-not-allowed border border-white/5"
                }`}
              >
                <Send className="w-4 h-4 text-current" />
              </button>
            </form>

          </div>
        </div>
      ) : (
        /* PANE B: INDUSTRY MARKET DYNAMIC KPIs (Visual charts using recharts) */
        <div className="space-y-6" id="ai-analytics-hub">
          
          {/* Key Figures Widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-summary-widgets">
            <div className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-850/60 font-mono">
              <span className="text-[10px] uppercase text-zinc-500">Salles de Cinéma Actives</span>
              <div className="text-2xl font-bold text-white mt-1">18 Écrans</div>
              <span className="text-[9.5px] text-emerald-400 flex items-center gap-0.5 mt-1">
                +4 prévus en 2026-27
              </span>
            </div>
            
            <div className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-850/60 font-mono">
              <span className="text-[10px] uppercase text-zinc-500">Fonds de Soutien Public</span>
              <div className="text-2xl font-bold text-white mt-1">2,4 Milliables FCFA</div>
              <span className="text-[9.5px] text-neutral-500">
                Budget FONSIC national
              </span>
            </div>

            <div className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-850/60 font-mono">
              <span className="text-[10px] uppercase text-zinc-500">Heures de diffusion Ivoirienne</span>
              <div className="text-2xl font-bold text-white mt-1">1,8M Heures</div>
              <span className="text-[9.5px] text-emerald-400">
                +24% en streaming vs 2024
              </span>
            </div>

            <div className="bg-zinc-900/30 p-5 rounded-xl border border-zinc-850/60 font-mono">
              <span className="text-[10px] uppercase text-zinc-500">Projets de Films Financés</span>
              <div className="text-2xl font-bold text-white mt-1">54 Projets</div>
              <span className="text-[9.5px] text-amber-500">
                Via Crowdfunding CinéCI
              </span>
            </div>
          </div>

          {/* Recharts Displays row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="stats-visual-grids">
            
            {/* Chart 1: Box Office entry lines */}
            <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-850 space-y-4">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">CROISSANCE PAR AN</span>
                <h4 className="text-sm font-bold text-white font-sans">Évolution des entrées en salle de cinéma (CI)</h4>
              </div>
              
              <div className="h-64" id="line-chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={boxOfficeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#18181b" />
                    <XAxis dataKey="year" stroke="#71717a" fontSize={11} fontStyle="italic" />
                    <YAxis stroke="#71717a" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", fontSize: "11px" }}
                      labelStyle={{ color: "#f59e0b" }}
                    />
                    <Line type="monotone" dataKey="entrées" stroke="#f59e0b" strokeWidth={2.5} name="Entrées nationales" dot={{ fill: "#f59e0b" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Genre distribution Pie Chart */}
            <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-850 space-y-4">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-500 uppercase">PART DE MARCHÉ PAR INTÉRÊT</span>
                <h4 className="text-sm font-bold text-white font-sans">Distribution des genres recherchés par le public</h4>
              </div>

              <div className="h-64 flex flex-col md:flex-row items-center justify-between" id="pie-chart-box">
                <div className="w-full md:w-1/2 h-[90%]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={genreDistributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {genreDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", fontSize: "11px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="w-full md:w-1/2 space-y-2 text-xs font-mono text-zinc-400 pl-4 py-2">
                  {genreDistributionData.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="text-zinc-500 font-bold">{entry.value}%</span>
                      <span className="text-zinc-300 truncate">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Analytics call to action */}
          <div className="bg-amber-500/5 p-5 rounded-xl border border-amber-500/10 flex flex-col sm:flex-row items-center justify-between gap-4" id="stat-analysis-bar">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5 justify-center sm:justify-start">
                <Sparkles className="w-4 h-4 text-amber-500" /> Analyse Prédictive de l'IA
              </h4>
              <p className="text-[11px] text-zinc-500 max-w-xl font-mono leading-relaxed">
                Notre algorithme IA de rentabilité peut croiser ces dynamiques démographiques avec vos contraintes de budget pour évaluer la profitabilité de vos films.
              </p>
            </div>
            
            <button
              onClick={handleAskStatsAnalysis}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 transition-colors text-black font-semibold text-xs rounded-lg shadow-md shrink-0 flex items-center gap-1.5"
            >
              <Bot className="w-4 h-4" /> Décrypter ces données avec l'IA
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
