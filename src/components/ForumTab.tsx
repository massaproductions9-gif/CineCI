/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ForumPost, ForumReply, UserAccount, StreamingMovie } from "../types";
import { initialForumPosts, initialMovies } from "../data";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, ThumbsUp, Plus, Tag, Search, ArrowLeft, 
  Send, Sparkles, Film, Filter, User, Calendar, Check, AlertCircle, Share2
} from "lucide-react";

interface ForumTabProps {
  userAccount: UserAccount;
  triggerToast?: (text: string, type?: "success" | "info") => void;
}

const CATEGORIES = [
  "Tout",
  "Général",
  "Débats & Critiques",
  "Production & Financement",
  "Annonces & Castings",
  "Technique & Scénario"
] as const;

type CategoryType = typeof CATEGORIES[number];

export default function ForumTab({ userAccount, triggerToast }: ForumTabProps) {
  // Persistence in localStorage
  const [posts, setPosts] = useState<ForumPost[]>(() => {
    const cached = localStorage.getItem("cineci_forum_posts");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Failed to parse cached forum posts:", e);
      }
    }
    return initialForumPosts;
  });

  // State
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryType>("Tout");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent");
  
  // Create Post Mode State
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<Exclude<CategoryType, "Tout">>("Général");
  const [newTagsStr, setNewTagsStr] = useState("");
  const [associatedMovieId, setAssociatedMovieId] = useState<string>("");

  // Create Reply State
  const [replyText, setReplyText] = useState("");

  // Persist edits to localStorage
  useEffect(() => {
    localStorage.setItem("cineci_forum_posts", JSON.stringify(posts));
  }, [posts]);

  // Load deep linked post on mount or when posts are updated
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const postParam = urlParams.get("post");
    if (postParam) {
      const match = posts.find(p => p.id === postParam);
      if (match) {
        setSelectedPostId(postParam);
      }
    }
  }, [posts]);

  // Toast feedback helper
  const notify = (text: string, type: "success" | "info" = "success") => {
    if (triggerToast) {
      triggerToast(text, type);
    } else {
      alert(text);
    }
  };

  // 1. Handlers
  const handleLikePost = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering details click
    setPosts(prevPosts =>
      prevPosts.map(p => {
        if (p.id !== postId) return p;

        const alreadyLiked = p.likedBy.includes(userAccount.email);
        const newLikedBy = alreadyLiked
          ? p.likedBy.filter(email => email !== userAccount.email)
          : [...p.likedBy, userAccount.email];
        
        return {
          ...p,
          likedBy: newLikedBy,
          likes: alreadyLiked ? p.likes - 1 : p.likes + 1
        };
      })
    );
    
    // Check original state to see what we did
    const originalPost = posts.find(p => p.id === postId);
    if (originalPost) {
      const alreadyLiked = originalPost.likedBy.includes(userAccount.email);
      if (!alreadyLiked) {
        notify("Vous avez aimé cette discussion !", "success");
      }
    }
  };

  const handleSharePost = (post: ForumPost, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening discussion card on list view click
    
    // Build a unique query parameter URL pointing to custom discussion ID
    const shareUrl = `${window.location.origin}${window.location.pathname}?tab=forum&post=${post.id}`;
    
    // Use Web Share API if supported and enabled
    if (navigator.share) {
      navigator.share({
        title: `Forum CinéCI : ${post.title}`,
        text: `Rejoignez le débat sur CinéCI : "${post.title}"`,
        url: shareUrl
      })
      .then(() => notify("Sujet partagé avec succès !", "success"))
      .catch((err) => {
        // If they dismiss/abort, or permission fails, fallback gracefully to clipboard
        copyToClipboard(shareUrl);
      });
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          notify("Lien de discussion unique copié dans le presse-papiers !", "success");
        })
        .catch(() => {
          fallbackCopyToClipboard(text);
        });
    } else {
      fallbackCopyToClipboard(text);
    }
  };

  const fallbackCopyToClipboard = (text: string) => {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      notify("Lien unique de discussion copié (méthode de secours) !", "success");
    } catch (err) {
      notify("Impossible de copier automatiquement. Veuillez copier l'adresse manuellement.", "info");
    }
  };

  const handleCreatePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      notify("Veuillez remplir le titre et le contenu.", "info");
      return;
    }

    const tagsArr = newTagsStr
      .split(",")
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const newPost: ForumPost = {
      id: "fp_" + Date.now(),
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
      authorName: userAccount.name,
      authorAvatar: userAccount.avatar || userAccount.name.charAt(0).toUpperCase(),
      authorRole: userAccount.type === "professionnel" ? "Professionnel PRO" : "Spectateur",
      authorEmail: userAccount.email,
      date: new Date().toLocaleDateString("fr-FR"),
      likes: 0,
      likedBy: [],
      tags: tagsArr.length > 0 ? tagsArr : ["CinéCI"],
      associatedMovieId: associatedMovieId || undefined,
      replies: []
    };

    setPosts(prev => [newPost, ...prev]);
    setIsCreatingPost(false);
    
    // Reset inputs
    setNewTitle("");
    setNewContent("");
    setNewCategory("Général");
    setNewTagsStr("");
    setAssociatedMovieId("");

    notify("Nouvelle discussion publiée avec succès !", "success");
  };

  const handleCreateReplySubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const newReply: ForumReply = {
      id: "fr_" + Date.now(),
      authorName: userAccount.name,
      authorAvatar: userAccount.avatar || userAccount.name.charAt(0).toUpperCase(),
      authorRole: userAccount.type === "professionnel" ? "Professionnel PRO" : "Spectateur",
      authorEmail: userAccount.email,
      content: replyText.trim(),
      date: new Date().toLocaleDateString("fr-FR") + " à " + new Date().toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }),
      likes: 0
    };

    setPosts(prevPosts =>
      prevPosts.map(p => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: [...p.replies, newReply]
        };
      })
    );

    setReplyText("");
    notify("Votre commentaire a bien été publié !", "success");
  };

  // 2. Filtration and Sorting processing
  const filteredPosts = posts.filter(post => {
    const matchesCategory = activeCategory === "Tout" || post.category === activeCategory;
    
    const term = searchQuery.toLowerCase();
    const matchesSearch = 
      post.title.toLowerCase().includes(term) ||
      post.content.toLowerCase().includes(term) ||
      post.authorName.toLowerCase().includes(term) ||
      post.tags.some(t => t.toLowerCase().includes(term));

    return matchesCategory && matchesSearch;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === "popular") {
      return b.likes - a.likes;
    } else {
      // Direct comparison of IDs/creation times or default reverse cron order
      return b.id.localeCompare(a.id);
    }
  });

  // Highlight specific posts or retrieve associative movie details
  const getMovieTitle = (movieId?: string) => {
    if (!movieId) return null;
    const movie = initialMovies.find(m => m.id === movieId);
    return movie ? movie.title : null;
  };

  const activePost = posts.find(p => p.id === selectedPostId);

  return (
    <div className="space-y-12">
      
      {/* 1. HERO HEADER */}
      <section className="relative py-12 border border-white/10 bg-[#0c0c0c] flex flex-col items-center text-center p-8 space-y-4 rounded-none overflow-hidden" id="forum-hero">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        
        <span className="text-[10px] text-amber-500 font-mono tracking-widest-editorial uppercase flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" />
          Réseau d'Échange Cinéphile
        </span>
        <h2 className="text-4xl md:text-5xl font-serif text-white font-light italic leading-tight">
          Le Forum Communautaire
        </h2>
        <p className="text-xs md:text-sm text-white/60 max-w-xl font-sans leading-relaxed">
          Partagez vos avis de films, proposez des collaborations de tournage, 
          menez des critiques constructives et connectez-vous aux professionnels du 7e art ivoirien.
        </p>

        {/* CTA launch form inside hero */}
        {!isCreatingPost && !selectedPostId && (
          <button
            onClick={() => setIsCreatingPost(true)}
            id="launch-new-thread-btn"
            className="mt-4 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold uppercase text-xs tracking-widest transition-all cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-black stroke-[3px]" />
            Créer un nouveau fil
          </button>
        )}
      </section>

      {/* 2. FORUM VIEW ROUTER (THREAD DETAIL VS LIST ENGINE) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR NAVIGATION & CATEGORY LISTINGS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="border border-white/10 bg-[#0c0c0c] p-5 space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#999] border-b border-white/10 pb-2">
              Thématiques
            </h4>
            <div className="flex flex-col gap-1">
              {CATEGORIES.map((category) => {
                const count = category === "Tout" 
                  ? posts.length 
                  : posts.filter(p => p.category === category).length;

                return (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveCategory(category);
                      if (selectedPostId) setSelectedPostId(null); // Go back to list on category filter
                      setIsCreatingPost(false);
                    }}
                    className={`text-left px-3 py-2 text-xs transition-all uppercase tracking-wider font-mono flex justify-between items-center ${
                      activeCategory === category && !selectedPostId && !isCreatingPost
                        ? "bg-amber-500/10 text-amber-500 font-bold border-l-2 border-amber-500 pl-4"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="text-[10px] opacity-40">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick info static card */}
          <div className="border border-amber-500/20 bg-amber-500/5 p-5 space-y-3 font-sans text-xs text-white/70">
            <div className="flex gap-2 items-center text-amber-500 font-semibold mb-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="uppercase text-[10px] tracking-wider font-mono">Charte de respect</span>
            </div>
            <p className="leading-relaxed">
              Pour garantir des échanges fructueux, bannissez les insultes et le spoil non marqué. Les cinéastes de la place vous lisent en direct. Soyez constructifs !
            </p>
          </div>
        </div>

        {/* MAIN PANEL CONTENT */}
        <div className="lg:col-span-3 space-y-6">
          
          <AnimatePresence mode="wait">
            
            {/* MODE A: CREATE A NEW THREAD FORM */}
            {isCreatingPost ? (
              <motion.div
                key="create-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="border border-white/15 bg-[#0c0c0c] p-6 md:p-8 space-y-6"
                id="create-thread-form-container"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h3 className="text-xl font-serif text-white italic">Lancer une nouvelle discussion</h3>
                  <button
                    onClick={() => setIsCreatingPost(false)}
                    className="text-xs uppercase tracking-widest font-mono text-white/50 hover:text-white cursor-pointer px-2 py-1 border border-white/10 hover:bg-white/5"
                  >
                    Annuler
                  </button>
                </div>

                <form onSubmit={handleCreatePostSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#999]">Titre de la discussion *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Analyse approfondie du rythme narratif dans les web-séries..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-[#111] border border-white/10 px-4 py-3 text-sm rounded-none text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-[#999]">Thématique / Catégorie *</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as any)}
                        className="w-full bg-[#111] border border-white/10 px-4 py-3 text-sm rounded-none text-white focus:outline-none focus:border-amber-500 font-mono"
                      >
                        {CATEGORIES.filter(cat => cat !== "Tout").map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-[#999] flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-white/40" />
                        Film Associé (Optionnel)
                      </label>
                      <select
                        value={associatedMovieId}
                        onChange={(e) => setAssociatedMovieId(e.target.value)}
                        className="w-full bg-[#111] border border-white/10 px-4 py-3 text-sm rounded-none text-white focus:outline-none focus:border-amber-500 font-mono"
                      >
                        <option value="">-- Aucun film spécifique --</option>
                        {initialMovies.map(movie => (
                          <option key={movie.id} value={movie.id}>{movie.title} ({movie.year})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#999]">Contenu du post *</label>
                    <textarea
                      required
                      rows={6}
                      placeholder="Décrivez votre idée, problématique ou retour de façon détaillée. Précisez si possible les minutes du film concerné."
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      className="w-full bg-[#111] border border-white/10 p-4 text-sm rounded-none text-white focus:outline-none focus:border-amber-500 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#999] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-white/40" />
                      Mots-clés / Tags (Séparés par virgules)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: scénario, dialogue, nouchi, ivoirien"
                      value={newTagsStr}
                      onChange={(e) => setNewTagsStr(e.target.value)}
                      className="w-full bg-[#111] border border-white/10 px-4 py-3 text-sm rounded-none text-[#ccc] focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCreatingPost(false)}
                      className="px-5 py-3 border border-white/10 hover:bg-white/5 uppercase text-[10px] tracking-widest font-mono text-white/60 transition-all cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold uppercase text-xs tracking-widest transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Check className="w-4 h-4 text-black stroke-[3.5px]" />
                      Publier le sujet
                    </button>
                  </div>
                </form>
              </motion.div>
            )

            // MODE B: ACTIVE THREAD COMPLETE DETAIL PANEL
            : selectedPostId && activePost ? (
              <motion.div
                key="thread-details"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
                id="active-thread-panel"
              >
                
                {/* Back Link */}
                <button
                  onClick={() => setSelectedPostId(null)}
                  className="group flex items-center gap-2 text-xs uppercase tracking-widest font-mono text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  Retourner aux discussions
                </button>

                {/* Main Thread Post Card */}
                <article className="border border-white/15 bg-[#0c0c0c] p-6 md:p-8 space-y-6">
                  
                  {/* Category & Date Info Indicator Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 text-[10px] uppercase font-mono tracking-wider">
                        {activePost.category}
                      </span>
                      {activePost.associatedMovieId && (
                        <span className="text-white/40 text-[10px] font-mono flex items-center gap-1.5 bg-white/5 px-2 py-1">
                          <Film className="w-3.5 h-3.5" />
                          Film : <span className="text-white font-bold">{getMovieTitle(activePost.associatedMovieId)}</span>
                        </span>
                      )}
                    </div>
                    <span className="text-white/40 text-[10px] font-mono flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Publié le {activePost.date}
                    </span>
                  </div>

                  {/* Thread Title */}
                  <h1 className="text-2xl md:text-3xl font-serif text-white font-light italic leading-tight">
                    {activePost.title}
                  </h1>

                  {/* Thread Author info */}
                  <div className="flex items-center gap-2.5 bg-white/5 py-2.5 px-4 rounded-none border border-white/10 w-fit">
                    <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-500 font-mono text-xs font-black flex items-center justify-center border border-amber-500/20 uppercase overflow-hidden shrink-0">
                      {activePost.authorAvatar.startsWith("http") || activePost.authorAvatar.startsWith("data:") ? (
                        <img src={activePost.authorAvatar} alt={activePost.authorName} className="w-full h-full object-cover" />
                      ) : (
                        activePost.authorAvatar
                      )}
                    </div>
                    <div>
                      <div className="text-xs text-white font-mono font-bold flex items-center gap-1.5">
                        {activePost.authorName}
                        <span className="text-[9px] px-1.5 py-0.5 bg-white/10 text-white/70 font-sans tracking-widest uppercase font-semibold">
                          {activePost.authorRole}
                        </span>
                      </div>
                      <div className="text-[10px] text-white/40 font-mono leading-none">{activePost.authorEmail}</div>
                    </div>
                  </div>

                  {/* Core Thread Text Content */}
                  <p className="text-sm text-white/80 leading-relaxed font-sans whitespace-pre-line bg-white/[0.02] p-5 border-l-2 border-amber-500/40 font-light">
                    {activePost.content}
                  </p>

                  {/* Tag badging row */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {activePost.tags.map(tag => (
                      <span key={tag} className="text-[9px] font-mono text-white/50 bg-white/5 border border-white/10 px-2 py-0.5 uppercase tracking-wider">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Reaction panel bottom bar */}
                  <div className="pt-4 border-t border-white/10 flex items-center gap-6">
                    <button
                      onClick={(e) => handleLikePost(activePost.id, e)}
                      className={`flex items-center gap-2 px-3 py-1.5 text-xs font-mono transition-colors border ${
                        activePost.likedBy.includes(userAccount.email)
                          ? "bg-amber-500/10 text-amber-500 border-amber-500/30 font-bold"
                          : "text-white/60 hover:text-white border-white/10 hover:bg-white/5"
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${activePost.likedBy.includes(userAccount.email) ? "fill-amber-500 stroke-amber-500" : ""}`} />
                      <span>{activePost.likes} Likes</span>
                    </button>

                    <span className="text-white/40 text-xs font-mono flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-white/30" />
                      <span>{activePost.replies.length} Réponses</span>
                    </span>

                    <button
                      onClick={(e) => handleSharePost(activePost, e)}
                      className="ml-auto flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-white/60 hover:text-amber-500 hover:border-amber-500/30 border border-white/10 hover:bg-white/5 transition-all cursor-pointer"
                      title="Partager cette discussion"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Partager</span>
                    </button>
                  </div>

                </article>

                {/* DISCUSSION REPLIES COMMENTS LIST */}
                <div className="space-y-4">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest-editorial text-amber-500 pb-2 border-b border-light border-white/10">
                    Réponses communautaires ({activePost.replies.length})
                  </h3>

                  <div className="space-y-3">
                    {activePost.replies.length === 0 ? (
                      <div className="border border-white/10 p-6 text-center text-xs text-white/40 font-mono bg-[#0c0c0c]">
                        Aucun commentaire publié pour l'instant. Soyez le premier à répondre !
                      </div>
                    ) : (
                      activePost.replies.map(reply => (
                        <div key={reply.id} className="border border-white/10 bg-[#0c0c0c] p-5 space-y-3.5">
                          
                          {/* Reply metadata author line */}
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-6 h-6 rounded-full bg-white/10 text-[#fff] font-mono text-[10px] font-bold flex items-center justify-center uppercase overflow-hidden shrink-0">
                                {reply.authorAvatar.startsWith("http") || reply.authorAvatar.startsWith("data:") ? (
                                  <img src={reply.authorAvatar} alt={reply.authorName} className="w-full h-full object-cover" />
                                ) : (
                                  reply.authorAvatar
                                )}
                              </div>
                              <div>
                                <span className="text-xs text-white font-mono font-bold flex items-center gap-1.5 flex-wrap">
                                  {reply.authorName}
                                  <span className="text-[8px] bg-white/5 text-white/50 border border-white/10 px-1 py-0.2 uppercase tracking-wide">
                                    {reply.authorRole}
                                  </span>
                                </span>
                                <span className="block text-[9px] text-white/30 font-mono leading-none mt-0.5">{reply.authorEmail}</span>
                              </div>
                            </div>

                            <span className="text-[10px] text-white/40 font-mono tracking-tight">{reply.date}</span>
                          </div>

                          {/* Reply body text */}
                          <p className="text-xs text-white/70 leading-relaxed font-sans pl-8 font-light">
                            {reply.content}
                          </p>

                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* POST REPLY COMMENT INPUT FORM */}
                <div className="border border-white/15 bg-[#0c0c0c] p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#333] text-amber-500 font-mono text-[9px] font-black flex items-center justify-center">
                      {userAccount.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#aaa]">
                      Répondre en tant que <strong className="text-white font-black">{userAccount.name}</strong> ({userAccount.type === "professionnel" ? "Professionnel PRO" : "Spectateur"})
                    </span>
                  </div>

                  <form onSubmit={(e) => handleCreateReplySubmit(e, activePost.id)} className="space-y-4">
                    <textarea
                      required
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Saisissez votre commentaire ici... (Vos propos sont publics)"
                      className="w-full bg-[#111] border border-white/10 p-3 text-xs rounded-none text-white focus:outline-none focus:border-amber-500 leading-relaxed font-sans"
                    />

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold uppercase text-xs tracking-widest transition-all cursor-pointer flex items-center gap-2"
                      >
                        <Send className="w-3.5 h-3.5 text-black" />
                        Envoyer le commentaire
                      </button>
                    </div>
                  </form>
                </div>

              </motion.div>
            )

            // MODE C: LIST ALL DISCUSSIONS THREADS WITH FILTERS
            : (
              <motion.div
                key="threads-list"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                
                {/* Search Bar and Sorting Selector Bar */}
                <div className="border border-white/10 bg-[#0c0c0c] p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full sm:max-w-sm">
                    <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-white/30" />
                    </span>
                    <input
                      type="text"
                      placeholder="Rechercher titre, tag, auteur..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#111] border border-white/10 pl-9 pr-4 py-2.5 text-xs rounded-none text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>

                  {/* Sort buttons */}
                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 shrink-0">
                      Trier par:
                    </span>
                    <div className="flex border border-white/10 bg-[#111]">
                      <button
                        onClick={() => setSortBy("recent")}
                        className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                          sortBy === "recent"
                            ? "bg-amber-500 text-black font-extrabold"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        Récents
                      </button>
                      <button
                        onClick={() => setSortBy("popular")}
                        className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                          sortBy === "popular"
                            ? "bg-amber-500 text-black font-extrabold"
                            : "text-white/60 hover:text-white"
                        }`}
                      >
                        Popularité
                      </button>
                    </div>
                  </div>
                </div>

                {/* THREAD CARDS RENDERING LOGIC */}
                <div className="space-y-4">
                  {sortedPosts.length === 0 ? (
                    <div className="border border-white/10 bg-[#0c0c0c] p-12 text-center text-xs text-white/40 font-mono tracking-widest-editorial uppercase">
                      Aucune discussion ne correspond à vos filtres. <br/>Lisez ou lancez un nouveau sujet !
                    </div>
                  ) : (
                    sortedPosts.map((post) => {
                      const userHasLiked = post.likedBy.includes(userAccount.email);
                      
                      return (
                        <div
                          key={post.id}
                          onClick={() => setSelectedPostId(post.id)}
                          className="border border-white/10 bg-[#0c0c0c] hover:bg-[#111] transition-all p-6 space-y-4 cursor-pointer relative group"
                        >
                          {/* Accent border highlight on hovering */}
                          <div className="absolute top-0 bottom-0 left-0 w-0 bg-amber-500 transition-all group-hover:w-1" />

                          {/* Top metadata line */}
                          <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono text-white/40">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="bg-white/5 border border-white/10 px-2 py-0.5 text-white/70 uppercase text-[9px]">
                                {post.category}
                              </span>
                              {post.associatedMovieId && (
                                <span className="text-amber-500/85 flex items-center gap-1 bg-amber-500/5 px-2 py-0.5 border border-amber-500/10">
                                  <Film className="w-3 h-3" />
                                  {getMovieTitle(post.associatedMovieId)}
                                </span>
                              )}
                            </div>
                            <span className="text-white/30">{post.date}</span>
                          </div>

                          {/* Thread Title */}
                          <h3 className="text-xl md:text-2xl font-serif text-white font-medium italic group-hover:text-amber-500 transition-colors">
                            {post.title}
                          </h3>

                          {/* Mini author summary snippet */}
                          <div className="flex items-center gap-1.5 text-xs text-white/50 font-sans">
                            <span className="font-mono text-[11px] text-white/70">{post.authorName}</span>
                            <span className="text-[10px] text-white/30">•</span>
                            <span className="text-[10px] uppercase font-mono text-white/40 font-bold bg-white/5 px-1.5 py-0.2">{post.authorRole}</span>
                          </div>

                          {/* Snippet extract content text */}
                          <p className="text-xs text-white/60 leading-relaxed font-sans line-clamp-2 pr-6 font-light">
                            {post.content}
                          </p>

                          {/* Tags row */}
                          <div className="flex flex-wrap gap-1.5">
                            {post.tags.map(tag => (
                              <span key={tag} className="text-[9px] font-mono text-white/40 bg-white/5 px-2 py-0.5 uppercase">
                                #{tag}
                              </span>
                            ))}
                          </div>

                          {/* Reactions panel on bottom card edge */}
                          <div className="pt-4 border-t border-white/10 flex gap-6 items-center">
                            
                            {/* Like button */}
                            <button
                              onClick={(e) => handleLikePost(post.id, e)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono transition-all border ${
                                userHasLiked 
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20 font-bold" 
                                  : "text-white/40 hover:text-white border-transparent hover:bg-white/5"
                              }`}
                            >
                              <ThumbsUp className={`w-3 h-3 ${userHasLiked ? "fill-amber-500 stroke-amber-500" : ""}`} />
                              <span>{post.likes}</span>
                            </button>

                            {/* Comment indicator badge */}
                            <div className="flex items-center gap-1.5 text-white/40 text-[11px] font-mono">
                              <MessageSquare className="w-3.5 h-3.5 text-white/30 font-light" />
                              <span>{post.replies.length} réponse{post.replies.length !== 1 && "s"}</span>
                            </div>

                            {/* Share button */}
                            <button
                              onClick={(e) => handleSharePost(post, e)}
                              className="ml-auto flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono text-white/40 hover:text-amber-500 border border-transparent hover:border-white/10 hover:bg-white/5 transition-all cursor-pointer"
                              title="Partager cette discussion"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Partager</span>
                            </button>

                          </div>

                        </div>
                      )
                    })
                  )}
                </div>

              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
