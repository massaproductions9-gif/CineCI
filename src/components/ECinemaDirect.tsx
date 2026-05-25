/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Tv, Play, Shield, Users, Radio, MessageSquare, Volume2, 
  HelpCircle, Sparkles, Lock, CreditCard, ChevronRight, AlertCircle,
  Clock, MapPin, Smile, Send, Star, Compass, Award, Heart, Eye
} from "lucide-react";
import { StreamingMovie } from "../types";

interface ECinemaDirectProps {
  isPremiumUser: boolean;
  onUpgradePrompt: () => void;
  onTriggerPayment?: (amount: number, title: string, type: "streaming" | "funding" | "ticketing", onSuccess: () => void) => void;
  onMovieWatch?: (movie: StreamingMovie) => void;
}

interface LiveScreening {
  id: string;
  movieId: string;
  movieTitle: string;
  cover: string;
  theaterName: string;
  location: string;
  startHour: number; // e.g. 14 for 14:00
  startMinute: number;
  durationMinutes: number;
  physicalPrice: number;
  virtualPrice: number;
  physicalAudience: number;
  virtualAudienceBase: number;
  videoUrl: string;
}

export default function ECinemaDirect({ 
  isPremiumUser, 
  onUpgradePrompt, 
  onTriggerPayment,
  onMovieWatch 
}: ECinemaDirectProps) {
  const [activeScreening, setActiveScreening] = useState<LiveScreening | null>(null);
  const [hasTicket, setHasTicket] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("cineci_ecinema_tickets");
    return saved ? JSON.parse(saved) : {};
  });

  // Track purchased virtual tickets
  useEffect(() => {
    localStorage.setItem("cineci_ecinema_tickets", JSON.stringify(hasTicket));
  }, [hasTicket]);

  // Selected screening in the main list
  const [selectedScreeningId, setSelectedScreeningId] = useState<string | null>(null);

  // Live video sync states
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [isJoined, setIsJoined] = useState<boolean>(false);
  const [isAudioAmbienceActive, setIsAudioAmbienceActive] = useState<boolean>(false);

  // Floating emojis feed
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; symbol: string; left: number }[]>([]);
  const emojiIdCounter = useRef(0);

  // Live chat state
  const [chatMessages, setChatMessages] = useState<{ id: string; user: string; text: string; time: string; systemColor?: string }[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Seed standard live screenings dynamically to ensure one is active, one has just ended, and one starting soon
  const [screeningsList, setScreeningsList] = useState<LiveScreening[]>([]);
  
  // Real-time fluctuating view counts, live viewers, and waiting rooms specs
  const [liveMetrics, setLiveMetrics] = useState<Record<string, {
    views: number;
    live: number;
    waiting: number;
  }>>({});

  useEffect(() => {
    const now = new Date();
    const currentHour = now.getHours();
    
    // Dynamic generation ensures the live hours perfectly wrap around the current clock
    const list: LiveScreening[] = [
      {
        id: "ls-1",
        movieId: "m2",
        movieTitle: "Le Gendarme d'Abobo",
        cover: "https://m.media-amazon.com/images/M/MV5BMjcxYzA4OTYtNjc3YS00YWU5LWIzYTUtMGNlMTM0ZGJjYThhXkEyXkFqcGdeQXVyMjg0MTI5NzI@._V1_FMjpg_UX1000_.jpg",
        theaterName: "Salle Anoumabo - Palais de la Culture",
        location: "Treichville, Abidjan",
        startHour: currentHour, // Starts exactly at the top of the current hour (Active right now!)
        startMinute: 0,
        durationMinutes: 115,
        physicalPrice: 3500,
        virtualPrice: 1500,
        physicalAudience: 184,
        virtualAudienceBase: 420,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-police-car-sirens-flashing-on-the-street-4500-large.mp4"
      },
      {
        id: "ls-2",
        movieId: "m1",
        movieTitle: "La Nuit des Rois",
        cover: "https://m.media-amazon.com/images/M/MV5BMzdjYTk5MWUtYTM4OC00NWZmLWFlYzUtNDI2YThjOWNkNGFlXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_FMjpg_UX1000_.jpg",
        theaterName: "Majestic Prima",
        location: "Prima Center, Marcory",
        startHour: (currentHour + 1) % 24, // Starts in the next hour (Starts soon!)
        startMinute: 15,
        durationMinutes: 93,
        physicalPrice: 5000,
        virtualPrice: 2000,
        physicalAudience: 95,
        virtualAudienceBase: 280,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-cinematic-shot-of-a-man-walking-in-slow-motion-41804-large.mp4"
      },
      {
        id: "ls-3",
        movieId: "m5",
        movieTitle: "Run de Philippe Lacôte",
        cover: "https://m.media-amazon.com/images/M/MV5BMjMzODU0NTkxMF5BMl5BanBnXkFtZTgwNTM0MTkxMjE@._V1_FMjpg_UX1000_.jpg",
        theaterName: "Majestic Sococé",
        location: "Deux Plateaux, Abidjan v-room",
        startHour: currentHour === 0 ? 23 : currentHour - 1, // Started last hour (Currently running towards end!)
        startMinute: 30,
        durationMinutes: 100,
        physicalPrice: 3500,
        virtualPrice: 1500,
        physicalAudience: 72,
        virtualAudienceBase: 195,
        videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-running-on-isolated-forest-road-4595-large.mp4"
      }
    ];

    setScreeningsList(list);

    // Bootstrap initial live statistics based on realistic base counts
    const initialMetrics: Record<string, { views: number; live: number; waiting: number }> = {};
    list.forEach(item => {
      initialMetrics[item.id] = {
        views: item.virtualAudienceBase * 10 + Math.floor(Math.random() * 250) + 1200,
        live: Math.floor(item.virtualAudienceBase * 0.9) + Math.floor(Math.random() * 45),
        waiting: item.id === "ls-2" 
          ? 180 + Math.floor(Math.random() * 40) // upcoming next hour has lots of waiting viewers
          : item.id === "ls-1" ? 18 + Math.floor(Math.random() * 10) : 5
      };
    });
    setLiveMetrics(initialMetrics);
  }, []);

  // Soft stats fluctuation timer loops representing viewers entering, leaving and cumulative ticket count increases
  useEffect(() => {
    if (screeningsList.length === 0) return;

    const timer = setInterval(() => {
      setLiveMetrics((prev) => {
        const updated = { ...prev };
        screeningsList.forEach((sc) => {
          const stats = updated[sc.id];
          if (!stats) return;

          const status = getScreeningStatus(sc);
          const isLiveNow = status.type === "live";
          const isUpcomingNow = status.type === "upcoming";

          // Fluctuate stats
          const liveDelta = Math.floor(Math.random() * 9) - 4; // -4 to +4
          const waitingDelta = Math.floor(Math.random() * 5) - 2; // -2 to +2
          const viewsDelta = isLiveNow ? Math.floor(Math.random() * 3) + 1 : 0; // views go up

          updated[sc.id] = {
            views: stats.views + viewsDelta,
            live: Math.max(12, stats.live + (isLiveNow ? liveDelta : isUpcomingNow ? Math.max(-1, liveDelta) : -8)),
            waiting: Math.max(0, stats.waiting + (isUpcomingNow ? waitingDelta : isLiveNow ? -1 : 0))
          };
        });
        return updated;
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [screeningsList]);

  // Compute live relative status of a screening
  const getScreeningStatus = (sc: LiveScreening) => {
    const now = new Date();
    const scStart = new Date();
    scStart.setHours(sc.startHour, sc.startMinute, 0, 0);

    const scEnd = new Date(scStart.getTime() + sc.durationMinutes * 60 * 1000);
    const nowTime = now.getTime();

    if (nowTime < scStart.getTime()) {
      // Future
      const diffMs = scStart.getTime() - nowTime;
      const minutesLeft = Math.ceil(diffMs / 1000 / 60);
      return {
        type: "upcoming" as const,
        label: `Débute dans ${minutesLeft} min`,
        progressPercent: 0,
        elapsedSeconds: 0
      };
    } else if (nowTime >= scStart.getTime() && nowTime <= scEnd.getTime()) {
      // Active playing
      const elapsedSec = Math.floor((nowTime - scStart.getTime()) / 1000);
      const progressPct = (elapsedSec / (sc.durationMinutes * 60)) * 100;
      return {
        type: "live" as const,
        label: "🔴 EN DIRECT DES SALLES",
        progressPercent: Math.min(progressPct, 100),
        elapsedSeconds: elapsedSec
      };
    } else {
      // Ended
      return {
        type: "ended" as const,
        label: "Terminée",
        progressPercent: 100,
        elapsedSeconds: sc.durationMinutes * 60
      };
    }
  };

  // Chat automated events loop (Simulates other cinema and online viewers)
  useEffect(() => {
    if (!isJoined || !activeScreening) return;

    // Initial message stack representing the active conversation in the room
    setChatMessages([
      { id: "init-1", user: "Koffi Hermann (Yopougon)", text: "Incroyable l'image ! On a l'impression d'être assis dans la même salle au Palais de la Culture 🍿", time: "Il y a 2m" },
      { id: "init-2", user: "SYSTÈME CINÉCI 🔴", text: "Liaison vidéo cryptée active en simultané avec l'amphithéâtre physique.", time: "14:35", systemColor: "text-amber-500" },
      { id: "init-3", user: "Sali Doumbia (Paris - Diaspora)", text: "Le décalage est parfait, mon frère est assis au Majestic à Marcory et m'a confirmé qu'on regarde exactement la même scène ! 🙌", time: "Il y a 1m" },
      { id: "init-4", user: "Awa N'Goran (Bouaké)", text: "Un grand pas pour le cinéma ivoirien, on adore l'ambiance !", time: "À l'instant" }
    ]);

    // Set up a clean interval to feed other virtual users comments
    const spectatorComments = [
      { user: "Dramane Touré (Bassam)", text: "Haha cette réplique de Gohou est légendaire 🤣 !", systemColor: "" },
      { user: "Majestic Public (Ambiance)", text: "● ÉCLAT DE RIRE GÉNÉRAL : La salle frissonne de sourires et applaudit ! 👏", systemColor: "text-sky-400 font-bold font-mono" },
      { user: "Mariam K. (San Pedro)", text: "La qualité sonore de la liaison est excellente.", systemColor: "" },
      { user: "Elie Assalé (Cocody)", text: "J'ai jeté des popcorns virtuels sur l'écran 😂🍿", systemColor: "" },
      { user: "Majestic Public (Ambiance)", text: "● SILENCE DRAMATIQUE : L'émotion est palpable dans le public en salle.", systemColor: "text-amber-500 italic font-mono" },
      { user: "Cédric Kouaho (Korhogo)", text: "Vive la Côte d'Ivoire ! Pouvoir vivre ça depuis le Nord c'est magique 🇨🇮", systemColor: "" }
    ];

    let count = 0;
    const interval = setInterval(() => {
      const comment = spectatorComments[count % spectatorComments.length];
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      
      setChatMessages((prev) => [
        ...prev,
        {
          id: `live-chat-${Date.now()}`,
          user: comment.user,
          text: comment.text,
          time: timeStr,
          systemColor: comment.systemColor
        }
      ]);
      count++;
    }, 15000);

    return () => clearInterval(interval);
  }, [isJoined, activeScreening]);

  // Handle chat scroll update
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    setChatMessages((prev) => [
      ...prev,
      {
        id: `user-msg-${Date.now()}`,
        user: "Vous (Médiateur e-Cinema)",
        text: inputMessage,
        time: timeStr
      }
    ]);
    setInputMessage("");

    // Simulate reactive popcorn throw on keyword Popcorn or Rire
    if (inputMessage.toLowerCase().includes("popcorn") || inputMessage.includes("🍿")) {
      triggerReactionField("🍿");
    } else if (inputMessage.toLowerCase().includes("rire") || inputMessage.toLowerCase().includes("mdr") || inputMessage.includes("😂")) {
      triggerReactionField("🤣");
    } else {
      triggerReactionField("❤️");
    }
  };

  const triggerReactionField = (emoji: string) => {
    const id = emojiIdCounter.current++;
    const randomLeft = Math.floor(Math.random() * 70) + 15; // Percent offset 15% to 85%
    setFloatingEmojis((prev) => [...prev, { id, symbol: emoji, left: randomLeft }]);

    // Trigger system message in chat
    if (emoji === "🍿") {
      setChatMessages(prev => [
        ...prev,
        { id: `sys-pop-${Date.now()}`, user: "Vous", text: "A lancé du popcorn virtuel dans la salle 🍿", time: "Maintenant", systemColor: "text-zinc-500 italic" }
      ]);
    }

    setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  };

  // Access check & Trigger ticket buy checkout flow
  const handleJoinScreening = (sc: LiveScreening) => {
    const isPremium = isPremiumUser;
    const hasTicketBought = hasTicket[sc.id];

    if (isPremium || hasTicketBought) {
      // Allow entry
      const status = getScreeningStatus(sc);
      if (status.type !== "live") {
        alert("La projection n'est pas encore en cours de diffusion. Prenez votre ticket et patientez jusqu'à l'heure exacte !");
        return;
      }
      setActiveScreening(sc);
      setElapsedTime(status.elapsedSeconds);
      setIsJoined(true);
      if (onMovieWatch) {
        onMovieWatch({
          id: sc.movieId,
          title: sc.movieTitle,
          cover: sc.cover,
          duration: `${sc.durationMinutes} min`,
          genre: "e-Cinema",
          year: 2026,
          director: "Liaison direct",
          description: `Séance en direct diffusée simultanément de ${sc.theaterName}`,
          videoUrl: sc.videoUrl,
          premium: false,
          rating: 4.8,
          cast: []
        });
      }
    } else {
      // Trigger mobile money ticket payment
      if (onTriggerPayment) {
        onTriggerPayment(
          sc.virtualPrice,
          `E-Ticket Liaison Directe : ${sc.movieTitle} (${sc.theaterName})`,
          "ticketing",
          () => {
            setHasTicket((prev) => ({ ...prev, [sc.id]: true }));
            // Success Auto Joined
            const status = getScreeningStatus(sc);
            setActiveScreening(sc);
            setElapsedTime(status.elapsedSeconds);
            setIsJoined(true);
          }
        );
      } else {
        // Mock fallback
        setHasTicket((prev) => ({ ...prev, [sc.id]: true }));
        const status = getScreeningStatus(sc);
        setActiveScreening(sc);
        setElapsedTime(status.elapsedSeconds);
        setIsJoined(true);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="ecinema-feature">
      
      {!isJoined ? (
        <>
          {/* Hero Explainer Section */}
          <div className="relative overflow-hidden bg-gradient-to-r from-red-950/20 via-[#0e0a0a] to-zinc-950 border border-red-500/10 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="absolute top-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl" />
            
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-red-500/15 border border-red-500/20 rounded text-[9.5px] font-mono text-red-400 font-bold tracking-widest uppercase">
                <Radio className="w-4 h-4 text-red-500 animate-pulse shrink-0" /> Liaison Nationale des Salles de Cinéma en Temps Réel
              </div>
              <h3 className="text-xl md:text-3xl font-serif italic text-white font-normal leading-snug">
                e-Cinema Direct : Vivez la salle de chez vous, en même temps que tout le monde !
              </h3>
              <p className="text-xs text-zinc-450 leading-relaxed font-sans font-light">
                Une prouesse numérique 100% ivoirienne. Nos serveurs connectés à Yamoussoukro, Abidjan et Grand-Bassam synchronisent le flux vidéo de la salle de projection en direct. Que vous soyez à Bouaké, Paris ou San Pedro, accédez à la même séance à la seconde près, avec la même ambiance sonore et le public physique !
              </p>
            </div>

            <div className="bg-zinc-900/60 p-4 border border-zinc-850 rounded-xl space-y-2 shrink-0 text-left max-w-xs">
              <span className="text-[10px] font-mono uppercase text-red-400 tracking-wider font-extrabold flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" /> COMMENT ÇA MARCHE ?
              </span>
              <ol className="text-[10.5px] text-zinc-400 space-y-1.5 list-decimal list-inside leading-snug font-sans">
                <li>Choisissez une projection active</li>
                <li>Prenez votre e-ticket virtuel (1 500F) ou accédez avec le <strong className="text-amber-500 font-bold">CinéCI Club</strong></li>
                <li>Le lecteur s'aligne à la seconde près à l'image courante de la salle</li>
                <li>Réagissez en direct avec le public !</li>
              </ol>
            </div>
          </div>

          {/* List of screenings */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
              <Tv className="text-red-500 w-4 h-4 shrink-0" /> PROGRAMME DES PROJECTIONS EN DIRECT DE LA SEMAINE
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {screeningsList.map((sc) => {
                const status = getScreeningStatus(sc);
                const hasTicketBought = hasTicket[sc.id];
                const cleanPrice = sc.virtualPrice;
                
                return (
                  <div 
                    key={sc.id}
                    onClick={() => setSelectedScreeningId(sc.id)}
                    className={`bg-gradient-to-b from-zinc-950 to-[#0a0a0a] border rounded-xl overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                      selectedScreeningId === sc.id 
                        ? "border-red-500/50 shadow-lg shadow-red-500/2 ring-1 ring-red-500/20" 
                        : "border-zinc-850 hover:border-zinc-800"
                    }`}
                  >
                    {/* Cover element */}
                    <div className="relative aspect-video bg-zinc-950">
                      <img src={sc.cover} alt={sc.movieTitle} className="w-full h-full object-cover" />
                      
                      {/* Live flashing badge overlay */}
                      <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                        {status.type === "live" ? (
                          <span className="px-2 py-0.5 bg-red-600 border border-red-500 text-white text-[9px] font-bold font-mono uppercase tracking-widest rounded flex items-center gap-1.5 shadow animate-pulse">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                            {status.label}
                          </span>
                        ) : status.type === "upcoming" ? (
                          <span className="px-2 py-0.5 bg-zinc-900 text-zinc-400 text-[9px] font-bold font-mono uppercase tracking-widest rounded border border-zinc-800">
                            {status.label}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-zinc-950/80 text-zinc-650 text-[9px] font-bold font-mono uppercase rounded">
                            {status.label}
                          </span>
                        )}
                      </div>

                      <div className="absolute top-2.5 right-2.5 bg-black/80 text-white border border-white/5 px-2 py-0.5 rounded text-[10px] font-mono">
                        Liaison Virtuelle
                      </div>

                      {status.type === "live" && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-900 overflow-hidden">
                          <div 
                            className="bg-red-500 h-full transition-all duration-300"
                            style={{ width: `${status.progressPercent}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Meta info info block */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <span className="text-[9.5px] uppercase font-mono tracking-wide text-zinc-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-red-500/70" /> {sc.theaterName}
                        </span>
                        <h5 className="text-sm font-bold text-white uppercase tracking-tight">{sc.movieTitle}</h5>
                        <p className="text-[10.5px] text-zinc-400 font-sans font-light line-clamp-2">
                          Séance en simultané direct. Synchronisation frame-accurate avec l'auditorium.
                        </p>
                      </div>

                      <div className="space-y-3 pt-2">
                        {/* Interactive schedule hour */}
                        <div className="flex items-center justify-between text-[11px] font-mono bg-zinc-900/40 p-2 rounded border border-zinc-900 text-zinc-300">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-zinc-500" /> Séance :</span>
                          <span className="font-bold text-white uppercase">{sc.startHour}h{String(sc.startMinute).padStart(2, "0")} UTC</span>
                        </div>

                        {/* Auditoire metrics */}
                        <div className="grid grid-cols-2 gap-2 text-[9.5px] font-mono text-zinc-500">
                          <div className="flex items-center gap-1 bg-[#0b0b0b] p-1.5 rounded border border-zinc-900" title="Nombre de spectateurs physiques assis dans la salle d'Abidjan">
                            <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" /> 
                            <span>Physique: <strong className="text-zinc-300 font-bold">{sc.physicalAudience}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 bg-[#0b0b0b] p-1.5 rounded border border-zinc-900" title="Spectateurs actuellement connectés au flux en ligne">
                            <Radio className="w-3.5 h-3.5 text-red-405 shrink-0 animate-pulse" /> 
                            <span>En Ligne: <strong className="text-zinc-300 font-bold">{liveMetrics[sc.id]?.live ?? sc.virtualAudienceBase}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 bg-[#0b0b0b] p-1.5 rounded border border-zinc-900" title="Nombre total de vues enregistrées sur cette séance">
                            <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> 
                            <span>Vues: <strong className="text-zinc-300 font-bold">{(liveMetrics[sc.id]?.views ?? (sc.virtualAudienceBase * 10)).toLocaleString()}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 bg-[#0b0b0b] p-1.5 rounded border border-zinc-900" title="Personnes en salle d'attente / file de lobby">
                            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" /> 
                            <span>En Attente: <strong className="text-zinc-300 font-bold">{(liveMetrics[sc.id]?.waiting ?? 0)}</strong></span>
                          </div>
                        </div>

                        {/* Interactive transaction call button */}
                        <div className="pt-2 border-t border-zinc-900/65 flex items-center justify-between gap-1">
                          <span className="text-xs font-mono font-black text-amber-500 tracking-tight">
                            {isPremiumUser ? "Gratuit (Adhérent)" : hasTicketBought ? "E-Ticket Actif ✔" : `${cleanPrice.toLocaleString()} FCFA`}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJoinScreening(sc);
                            }}
                            className={`px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider rounded uppercase cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 ${
                              status.type !== "live"
                                ? "bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed"
                                : isPremiumUser || hasTicketBought
                                  ? "bg-red-500 text-white hover:bg-red-400"
                                  : "bg-amber-500 text-black hover:bg-amber-400"
                            }`}
                          >
                            <Play className="w-3 h-3 fill-current text-current" />
                            {status.type !== "live" 
                              ? "Programmé" 
                              : isPremiumUser || hasTicketBought 
                                ? "Entrer en Salle Directe" 
                                : "Prendre mon E-Ticket"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        /* Immersive Virtual Room view active */
        <div className="bg-[#050505] border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl space-y-0" id="live-virtual-theatre-arena">
          
          {/* Main Top control banner with theater meta info */}
          <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.2 bg-red-500/10 text-red-400 border border-red-500/20 text-[8px] font-bold font-mono uppercase tracking-widest rounded shrink-0">LIAISON SALLE EN COURS</span>
                  <span className="text-[10.5px] text-zinc-400 font-mono truncate hidden sm:inline">{activeScreening?.theaterName} ({activeScreening?.location})</span>
                </div>
                <h4 className="text-sm md:text-base font-bold text-white uppercase tracking-tight truncate mt-0.5">{activeScreening?.movieTitle}</h4>
              </div>
            </div>

            <button
              onClick={() => {
                setIsJoined(false);
                setIsAudioAmbienceActive(false);
                setActiveScreening(null);
                setChatMessages([]);
              }}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-xs font-mono text-zinc-300 font-bold border border-zinc-800 rounded transition-all active:scale-95 cursor-pointer"
            >
              ◀ Sortir de la Salle Direct
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Aspect theater video player column */}
            <div className="lg:col-span-8 bg-black relative flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-900 h-[320px] sm:h-[450px]">
              
              {/* Floating Emojis animations container */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
                <AnimatePresence>
                  {floatingEmojis.map((emoji) => (
                    <motion.div
                      key={emoji.id}
                      initial={{ opacity: 0, y: "110%", scale: 1 }}
                      animate={{ opacity: 0.95, y: "15%", scale: 1.6 }}
                      exit={{ opacity: 0, y: "-10%", scale: 1.2 }}
                      transition={{ duration: 2.5, ease: "easeOut" }}
                      className="absolute text-3xl select-none filter drop-shadow-[0_0_8px_rgba(239,68,68,0.35)]"
                      style={{ left: `${emoji.left}%`, bottom: "0" }}
                    >
                      {emoji.symbol}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Faint ambient hum loader placeholder */}
              {isAudioAmbienceActive && (
                <div className="absolute top-4 left-4 z-20 bg-sky-950/90 text-sky-400 border border-sky-500/30 px-3 py-1.5 rounded text-[9.5px] font-mono uppercase tracking-widest flex items-center gap-1.5 shadow-lg animate-fade-in animate-pulse">
                  <Volume2 className="w-3.5 h-3.5 text-current animate-bounce" /> LIAISON ACOUSTIQUE SALLE ACTIVE (AMBIANCE D'AUDITORIUM)
                </div>
              )}

              {/* Real synchronized stream video tag */}
              <iframe
                src={`${activeScreening?.videoUrl}?autoplay=1&mute=${isAudioAmbienceActive ? 0 : 1}&t=${elapsedTime}`}
                className="w-full h-full object-cover hidden"
                title="Theater direct hidden sync"
              />
              <div className="w-full h-full relative group">
                {/* HTML Video controls elements */}
                <video
                  src={activeScreening?.videoUrl}
                  id="cinema-virtual-projection-media"
                  controls={false}
                  autoPlay
                  muted={!isAudioAmbienceActive}
                  className="w-full h-full object-contain"
                  onLoadedMetadata={(e) => {
                    // Set precise synchrone starting time corresponding to physical audience projection offset
                    const targetVideo = e.currentTarget;
                    if (targetVideo) {
                      targetVideo.currentTime = Math.min(elapsedTime, targetVideo.duration - 5);
                      targetVideo.play().catch(() => {});
                    }
                  }}
                />

                {/* Overlaid Synchrone information strip */}
                <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2.5 p-2 bg-black/85 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
                    <span>SYNCHRO EN DIRECT • EN SÉANCE PHYSIQUE</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-650">Acoustique:</span>
                    <button
                      onClick={() => setIsAudioAmbienceActive(!isAudioAmbienceActive)}
                      className={`text-[9.5px] font-bold uppercase cursor-pointer px-2.5 py-1 border transition-all rounded ${
                        isAudioAmbienceActive 
                          ? "bg-sky-500/10 border-sky-500 text-sky-450 font-black animate-pulse" 
                          : "bg-zinc-900 border-zinc-800 hover:text-white"
                      }`}
                      title="Simuler l'ambiance sonore du public dans la salle de cinéma physique"
                    >
                      {isAudioAmbienceActive ? "Micro On (Ambiance) 🔊" : "Micro Off (Silence) 🔇"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live interaction community chatroom */}
            <div className="lg:col-span-4 bg-zinc-950 flex flex-col justify-between h-[320px] sm:h-[450px]">
              
              {/* Headboard status */}
              <div className="p-3 bg-zinc-950 border-b border-zinc-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <span className="text-[10px] font-mono text-zinc-500 uppercase flex items-center gap-1.5 font-bold">
                  <MessageSquare className="w-3.5 h-3.5 text-red-500" /> Salon Virtuel de la Salle
                </span>
                
                <div className="flex flex-wrap gap-2 items-center text-[9px] font-mono">
                  <span className="text-emerald-400 font-bold bg-emerald-500/5 border border-emerald-500/15 px-2 py-0.5 rounded uppercase flex items-center gap-1" title="Spectateurs connectés en direct">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                    {activeScreening ? (liveMetrics[activeScreening.id]?.live ?? activeScreening.virtualAudienceBase + 12).toLocaleString() : 0} en direct
                  </span>
                  
                  <span className="text-sky-400 font-bold bg-sky-500/5 border border-sky-500/15 px-2 py-0.5 rounded uppercase flex items-center gap-1" title="Cumul total des spectateurs connectés à cette séance">
                    <Eye className="w-3 h-3 text-sky-400" />
                    {activeScreening ? (liveMetrics[activeScreening.id]?.views ?? activeScreening.virtualAudienceBase * 10).toLocaleString() : 0} vues
                  </span>
                  
                  <span className="text-amber-500 font-bold bg-amber-500/5 border border-amber-500/15 px-2 py-0.5 rounded uppercase flex items-center gap-1" title="Spectateurs dans la file d'attente / lobby de synchronisation">
                    <Clock className="w-3 h-3 text-amber-500" />
                    {activeScreening ? (liveMetrics[activeScreening.id]?.waiting ?? 0) : 0} attente
                  </span>
                </div>
              </div>

              {/* Message scroll log area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5" id="virtual-chat-scrollpane">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="text-xs font-mono space-y-0.5 animate-fade-in line-clamp-4 leading-relaxed">
                    <div className="flex justify-between items-baseline gap-2">
                      <span className={`font-black text-[10.5px] ${msg.systemColor ? msg.systemColor : "text-zinc-350"}`}>
                        {msg.user}
                      </span>
                      <span className="text-[8.5px] text-zinc-600 shrink-0 font-light">{msg.time}</span>
                    </div>
                    <p className={`text-[11px] leading-relaxed break-words font-sans ${msg.systemColor ? "text-amber-500 font-bold font-mono" : "text-zinc-400 font-light"}`}>
                      {msg.text}
                    </p>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Dynamic emoji popcorn applause reaction tray */}
              <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-900 flex justify-between gap-1 items-center shrink-0" id="chat-emoji-reaction-bar">
                <span className="text-[9px] text-zinc-500 uppercase font-mono font-bold">Réactions Salles :</span>
                <div className="flex gap-2">
                  {[
                    { symbol: "🍿", label: "Popcorn", title: "Jeter du popcorn" },
                    { symbol: "👏", label: "Clap", title: "Applaudissements" },
                    { symbol: "🤣", label: "Rire", title: "Éclater de rire" },
                    { symbol: "❤️", label: "Love", title: "Lancer un cœur" }
                  ].map((emoji) => (
                    <button
                      key={emoji.symbol}
                      type="button"
                      onClick={() => triggerReactionField(emoji.symbol)}
                      className="p-1.5 bg-zinc-900 hover:bg-zinc-800 transition-all text-sm rounded cursor-pointer duration-100 hover:scale-115 active:scale-90 border border-zinc-850 flex items-center"
                      title={emoji.title}
                    >
                      {emoji.symbol}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat formulation typing slot */}
              <form onSubmit={handleSendChatMessage} className="p-3 bg-zinc-950/60 border-t border-zinc-900 flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Écrire un message à la salle..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 px-3 py-2 bg-[#0d0d0d] border border-zinc-850 rounded text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white rounded text-xs font-mono font-bold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1 shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-current" />
                </button>
              </form>

            </div>
          </div>

          {/* Description details bar and guide checklist */}
          <div className="p-6 md:p-8 bg-zinc-950 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-zinc-905 border border-zinc-850 text-red-500 rounded-lg flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-mono uppercase text-zinc-550 block font-bold">Sélection d'Auteur Côte d'Ivoire</h5>
                  <span className="text-sm font-bold text-white uppercase">{activeScreening?.movieTitle}</span>
                </div>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans font-light">
                Vous assistez à la projection de {activeScreening?.movieTitle} en synchronisation parfaite avec les fauteuils physiques de l'ambassade culturelle de CinéCI. L'intégralité des revenus issus des ventes de tickets virtuels est affectée aux exploitants et titulaires de droits de l'œuvre par l'intermédiaire sécurisé des guichets de reversement du BURIDA.
              </p>
            </div>

            <div className="md:col-span-4 bg-zinc-900/40 p-4 border border-zinc-850 rounded-xl space-y-2 text-zinc-400 text-center flex flex-col justify-center">
              <span className="text-[10.5px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Liaison Qualité</span>
              <p className="text-[9.5px]/relaxed text-zinc-550 italic leading-snug font-sans">
                Débit de diffusion actif • Signal HLS adaptatif 1080p • Réducteur asynchrone d'échos acoustique enclenché.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
