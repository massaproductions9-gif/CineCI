/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { StreamingMovie, MovieReview } from "../types";
import { initialMovies } from "../data";
import { 
  Play, Lock, Star, Sparkles, Film, Clock, User, X, 
  Check, Eye, Heart, UploadCloud, ShieldCheck, AlertCircle, Ticket,
  Trash2, Loader2, Tv, Globe, Languages, FileVideo, Image, Clapperboard
} from "lucide-react";
import ECinemaDirect from "./ECinemaDirect";

interface StreamingTabProps {
  onMovieWatch?: (movie: StreamingMovie) => void;
  isPremiumUser: boolean;
  onUpgradePrompt: () => void;
  userType?: "spectateur" | "professionnel";
  onToggleUserType?: (newType: "spectateur" | "professionnel") => void;
  watchlist?: string[];
  onToggleWatchlist?: (movieId: string) => void;
  autoplayMovieId?: string | null;
  onClearAutoplay?: () => void;
  onGoToTicketing?: (eventId: string) => void;
  onTriggerPayment?: (amount: number, title: string, type: "streaming" | "funding" | "ticketing", onSuccess: () => void) => void;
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

export default function StreamingTab({ 
  onMovieWatch, 
  isPremiumUser, 
  onUpgradePrompt,
  userType = "spectateur",
  onToggleUserType,
  watchlist = [],
  onToggleWatchlist,
  autoplayMovieId,
  onClearAutoplay,
  onGoToTicketing,
  onTriggerPayment
}: StreamingTabProps) {
  const [movies, setMovies] = useState<StreamingMovie[]>(() => {
    const saved = localStorage.getItem("cineci_movies");
    return saved ? JSON.parse(saved) : initialMovies;
  });

  useEffect(() => {
    localStorage.setItem("cineci_movies", JSON.stringify(movies));
  }, [movies]);

  const [selectedGenre, setSelectedGenre] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeMovie, setActiveMovie] = useState<StreamingMovie | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Fallback initial reviews list
  const defaultReviews: MovieReview[] = [
    {
      id: "r1",
      movieId: "m1",
      userName: "Jean-Eudes Koffi",
      userEmail: "visiteur@cineci.ci",
      rating: 5,
      reviewText: "Un chef d'œuvre absolu de Philippe Lacôte ! Les métaphores poétiques et l'ambiance de la MACA sont envoûtantes.",
      dateStr: "12/04/2026"
    },
    {
      id: "r2",
      movieId: "m1",
      userName: "Amina Touré",
      userEmail: "visiteur@cineci.ci",
      rating: 4,
      reviewText: "Superbe réalisation, les acteurs sont incroyables de justesse. La culture ivoirienne y est magnifiquement dépeinte.",
      dateStr: "02/05/2026"
    },
    {
      id: "r3",
      movieId: "m2",
      userName: "Michel Yao",
      userEmail: "visiteur@cineci.ci",
      rating: 5,
      reviewText: "Gohou Michel est hilarant, une comédie loufoque et touchante sur la gendarmerie d'Abobo. Du grand cinéma populaire !",
      dateStr: "15/05/2026"
    },
    {
      id: "r4",
      movieId: "m3",
      userName: "Djeneba Diop",
      userEmail: "visiteur@cineci.ci",
      rating: 5,
      reviewText: "Delta et Bohiri, le duo éternel africain. Regarder cette série fait remonter tellement de merveilleux souvenirs d'enfance.",
      dateStr: "20/05/2026"
    }
  ];

  // Load reviews from local storage
  const [reviews, setReviews] = useState<MovieReview[]>(() => {
    const saved = localStorage.getItem("cineci_movie_reviews");
    return saved ? JSON.parse(saved) : defaultReviews;
  });

  // Save reviews to local storage whenever they update
  useEffect(() => {
    localStorage.setItem("cineci_movie_reviews", JSON.stringify(reviews));
  }, [reviews]);

  // Review submission state managers
  const [userRating, setUserRating] = useState<number>(5);
  const [reviewAuthor, setReviewAuthor] = useState<string>("");
  const [reviewContent, setReviewContent] = useState<string>("");

  // Dynamically calculate average rating including user feedback
  const getMovieAverageRating = (movieId: string, baseRating: number) => {
    const movieReviews = reviews.filter(r => r.movieId === movieId);
    if (movieReviews.length === 0) return baseRating;
    const total = movieReviews.reduce((sum, r) => sum + r.rating, 0);
    return parseFloat((total / movieReviews.length).toFixed(1));
  };

  const getMovieReviewCount = (movieId: string) => {
    return reviews.filter(r => r.movieId === movieId).length;
  };

  const handleAddReview = (movieId: string) => {
    if (!reviewAuthor.trim() || !reviewContent.trim()) {
      return;
    }

    const newRev: MovieReview = {
      id: `rev-${Date.now()}`,
      movieId,
      userName: reviewAuthor,
      userEmail: "visiteur@cineci.ci",
      rating: userRating,
      reviewText: reviewContent,
      dateStr: new Date().toLocaleDateString("fr-FR")
    };

    setReviews([newRev, ...reviews]);
    setReviewContent("");
    setUserRating(5);
  };

  useEffect(() => {
    if (autoplayMovieId) {
      const target = movies.find(m => m.id === autoplayMovieId);
      if (target) {
        // If the movie requires premium and the user is not premium, click will naturally prompt upgrade,
        // otherwise let's directly play
        if (target.premium && !isPremiumUser) {
          onUpgradePrompt();
        } else {
          setActiveMovie(target);
          setIsPlaying(true);
          if (onMovieWatch) {
            onMovieWatch(target);
          }
        }
      }
      if (onClearAutoplay) {
        onClearAutoplay();
      }
    }
  }, [autoplayMovieId, movies, isPremiumUser, onClearAutoplay, onMovieWatch, onUpgradePrompt]);

  // Filmmaker submission form states
  const [newTitle, setNewTitle] = useState("");
  const [newGenre, setNewGenre] = useState("Drame");
  const [newDuration, setNewDuration] = useState("1h 45min");
  const [newDescription, setNewDescription] = useState("");
  const [newPremium, setNewPremium] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // Expanded fields for professional creator control
  const [newDirector, setNewDirector] = useState("Amandine Koffi");
  const [newCast, setNewCast] = useState("Marie-Josée N'Goran, Guy Kalou, Michel Bohiri");
  const [newYear, setNewYear] = useState(2026);
  const [newLanguage, setNewLanguage] = useState("Français / Dioula");
  const [newAccessType, setNewAccessType] = useState<"premium" | "public" | "ticket">("public");

  // Media upload simulation and drag and drop states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStep, setUploadStep] = useState("");
  const [selectedPosterFile, setSelectedPosterFile] = useState<File | null>(null);
  const [selectedPosterPreview, setSelectedPosterPreview] = useState<string>("");
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [dragOverPoster, setDragOverPoster] = useState(false);
  const [dragOverVideo, setDragOverVideo] = useState(false);

  // Drag and drop handlers for poster cover
  const handlePosterDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragOverPoster(true);
    } else if (e.type === "dragleave") {
      setDragOverPoster(false);
    }
  };

  const handlePosterDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverPoster(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setSelectedPosterFile(file);
        setSelectedPosterPreview(URL.createObjectURL(file));
      }
    }
  };

  const handlePosterSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        setSelectedPosterFile(file);
        setSelectedPosterPreview(URL.createObjectURL(file));
      }
    }
  };

  // Drag and drop handlers for video file
  const handleVideoDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragOverVideo(true);
    } else if (e.type === "dragleave") {
      setDragOverVideo(false);
    }
  };

  const handleVideoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverVideo(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("video/")) {
        setSelectedVideoFile(file);
      }
    }
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("video/")) {
        setSelectedVideoFile(file);
      }
    }
  };

  // Genre pills list including "Ma Playlist" for spectators
  const genres = ["Tous", "e-Cinema Direct 🔴", "Ma Playlist", "Drame", "Comédie", "Fantastique", "Série", "Action"];

  const filteredMovies = movies.filter((movie) => {
    let matchesGenre = true;
    if (selectedGenre === "Ma Playlist") {
      matchesGenre = watchlist.includes(movie.id);
    } else if (selectedGenre !== "Tous") {
      matchesGenre = movie.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    }

    const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          movie.director.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          movie.cast.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesGenre && matchesSearch;
  });

  const featuredMovie = movies.find(m => m.trending) || movies[0];

  const handlePlayMovie = (movie: StreamingMovie) => {
    if (movie.premium && !isPremiumUser) {
      onUpgradePrompt();
      return;
    }
    setActiveMovie(movie);
    isPlaying; // dummy assertion
    setIsPlaying(true);
    if (onMovieWatch) {
      onMovieWatch(movie);
    }
  };

  const handleProSubmitFilm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDescription) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStep("Initialisation de la liaison haut-débit sécurisée avec Abidjan (ARTCI)...");

    let prog = 0;
    const interval = setInterval(() => {
      prog += 5;
      if (prog > 100) prog = 100;
      setUploadProgress(prog);

      if (prog <= 15) {
        setUploadStep("Validation des intégrités de fichiers vidéo (Format MP4/H264)...");
      } else if (prog <= 35) {
        setUploadStep("Impulsion et découpage dynamique en paquets adaptifs HLS (Multi-débit)...");
      } else if (prog <= 55) {
        setUploadStep("Enregistrement de la licence de droits d'auteur au Registre National BURIDA...");
      } else if (prog <= 80) {
        setUploadStep("Encodage automatique de la version de compression mobile (Fidelity mobile)...");
      } else if (prog <= 95) {
        setUploadStep("Vérification des filigranes numériques et des visas de diffusion culturelle...");
      } else {
        setUploadStep("Routage asynchrone CDN vers les clusters serveurs de Yamoussoukro & Bassam...");
      }

      if (prog >= 100) {
        clearInterval(interval);
        
        // Final movie structure
        const submittedFilm: StreamingMovie = {
          id: `sub-${Date.now()}`,
          title: newTitle,
          cover: selectedPosterPreview || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=600",
          duration: newDuration,
          genre: newGenre,
          year: newYear,
          director: newDirector || "Producteur Anonyme",
          description: newDescription,
          videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-cinematic-shot-of-a-man-walking-in-slow-motion-41804-large.mp4",
          premium: newAccessType === "premium",
          rating: 5.0,
          cast: newCast.split(",").map(c => c.trim()).filter(Boolean),
        };

        setMovies([submittedFilm, ...movies]);
        setSubmissionSuccess(true);
        setIsUploading(false);
        setUploadProgress(0);
        setUploadStep("");
        
        // Reset states
        setNewTitle("");
        setNewDescription("");
        setNewDuration("1h 45min");
        setSelectedPosterFile(null);
        setSelectedPosterPreview("");
        setSelectedVideoFile(null);

        setTimeout(() => {
          setSubmissionSuccess(false);
        }, 7000);
      }
    }, 120);
  };

  return (
    <div className="space-y-8" id="streaming-section">
      
      {/* Featured Hero Banner */}
      {featuredMovie && !searchQuery && selectedGenre === "Tous" && (
        <div 
          className="relative min-h-[360px] md:min-h-[420px] rounded-2xl overflow-hidden flex items-end p-6 md:p-10 border border-amber-500/10 shadow-2xl transition-all duration-300 hover:border-amber-500/20 animate-fade-in"
          id="featured-hero-banner"
        >
          {/* Active background cover image with fallback */}
          <img 
            src={featuredMovie.cover}
            alt={featuredMovie.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLImageElement).src = getBackupCover(featuredMovie.id);
            }}
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          {/* Linear gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/30 z-5" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> À LA UNE EN CÔTE D'IVOIRE
            </div>
            
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight" id="hero-title">
              {featuredMovie.title}
            </h2>

            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs md:text-sm text-zinc-300 font-mono">
              <span>Réal: {featuredMovie.director}</span>
              <span>•</span>
              <span>{featuredMovie.year}</span>
              <span>•</span>
              <span className="text-amber-400">{featuredMovie.genre}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-yellow-400">
                <Star className="w-3.5 h-3.5 fill-current" /> {getMovieAverageRating(featuredMovie.id, featuredMovie.rating)}
              </span>
            </div>

            <p className="text-sm md:text-base text-zinc-400 line-clamp-3 leading-relaxed font-light">
              {featuredMovie.description}
            </p>

            <div className="flex gap-3 pt-2">
              <button
                id="hero-play-btn"
                onClick={() => handlePlayMovie(featuredMovie)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-black font-semibold rounded-lg hover:bg-amber-400 active:scale-95 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" /> Regarder Maintenant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between" id="streaming-controls">
        <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 font-mono" id="genre-filters">
          {genres.map((genre) => {
            const isPlaylist = genre === "Ma Playlist";
            // Highlight list selection
            let active = selectedGenre === genre;
            return (
              <button
                key={genre}
                id={`filter-genre-${genre.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSelectedGenre(genre)}
                className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-amber-500 text-black border-amber-500 shadow-md"
                    : "bg-zinc-900 text-zinc-300 border-zinc-805 hover:bg-zinc-800"
                }`}
              >
                {isPlaylist && <Heart className={`w-3 h-3 ${active ? "fill-black text-black" : "text-amber-500"}`} />}
                {genre}
                {isPlaylist && watchlist.length > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${active ? "bg-black text-amber-500" : "bg-amber-500/25 text-amber-400"}`}>
                    {watchlist.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-80" id="movie-search">
          <input
            type="text"
            id="search-input"
            placeholder="Rechercher un film, réalisateur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 py-2.5 text-sm bg-zinc-900 border border-zinc-805 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Grid of Movies */}
      {selectedGenre === "e-Cinema Direct 🔴" ? (
        <ECinemaDirect
          isPremiumUser={isPremiumUser}
          onUpgradePrompt={onUpgradePrompt}
          onTriggerPayment={onTriggerPayment}
          onMovieWatch={onMovieWatch}
        />
      ) : (
        <div className="space-y-4" id="movie-catalog">
          <h3 className="text-xl font-bold text-white flex items-center gap-2 font-sans tracking-tight">
          <Film className="w-5 h-5 text-amber-500" /> 
          {selectedGenre === "Tous" 
            ? "Toutes les Productions Éburnéennes" 
            : selectedGenre === "Ma Playlist"
            ? "Ma Sélection & Coups de Cœur"
            : `${selectedGenre} Ivoirien`}
          <span className="text-sm font-normal text-zinc-500 font-mono">({filteredMovies.length})</span>
        </h3>

        {filteredMovies.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950 rounded-xl border border-dashed border-zinc-850 text-zinc-500 font-mono text-xs max-w-lg mx-auto space-y-2">
            <AlertCircle className="w-5 h-5 mx-auto text-zinc-600 animate-pulse" />
            <p className="uppercase tracking-wider text-zinc-400">Aucune production disponible</p>
            <p className="text-[10px] text-zinc-500 leading-relaxed font-sans font-light">
              {selectedGenre === "Ma Playlist" 
                ? "Cliquez sur l'icône de cœur sur les affiches de films pour bâtir votre playlist personnalisée !" 
                : "Ajustez vos filtres de recherche ou sélectionnez une catégorie différente."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredMovies.map((movie: any) => {
              const isFav = watchlist.includes(movie.id);
              return (
                <div
                  key={movie.id}
                  id={`movie-card-${movie.id}`}
                  className="group bg-zinc-950 rounded-xl overflow-hidden border border-zinc-850 hover:border-amber-500/40 transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-lg relative"
                >
                  {/* Image Cover container */}
                  <div className="relative aspect-video overflow-hidden bg-zinc-950">
                    <img
                      src={movie.cover}
                      alt={movie.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getBackupCover(movie.id, movie.cover);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Dark overlay with hover trigger */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <button
                        onClick={() => handlePlayMovie(movie)}
                        className="w-full py-2 bg-amber-500 text-black text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current text-current" /> Lancer le Lecteur
                      </button>
                    </div>

                    {/* Left corner Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1.5">
                      {movie.pendingReview ? (
                        <span className="px-2 py-0.5 rounded text-[8.5px] font-bold tracking-widest bg-sky-500 text-white font-mono uppercase">
                          SOUMIS • EN COURS
                        </span>
                      ) : movie.premium ? (
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold tracking-wider bg-amber-500 text-black flex items-center gap-1 border border-amber-400/30 font-mono">
                          <Lock className="w-2.5 h-2.5" /> PREMIUM
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                          ACCÈS LIBRE
                        </span>
                      )}
                    </div>

                    {/* Public Rating */}
                    {!movie.pendingReview && (
                      <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/70 text-amber-400 flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current text-amber-400" /> {getMovieAverageRating(movie.id, movie.rating)}
                      </div>
                    )}

                    {/* Add/Remove Favorit (Watchlist) interactive button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onToggleWatchlist) onToggleWatchlist(movie.id);
                      }}
                      className="absolute bottom-2 right-2 p-1.5 rounded-full bg-black/80 hover:bg-black text-amber-500 transition-all border border-white/5 z-20 cursor-pointer"
                      title={isFav ? "Retirer de ma sélection" : "Ajouter à ma sélection"}
                    >
                      <Heart className={`w-3.5 h-3.5 transition-all ${isFav ? "fill-amber-500 text-amber-500 scale-110 animate-bounce" : "text-white/60 hover:text-amber-500"}`} />
                    </button>
                  </div>

                  {/* Info block */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-white group-hover:text-amber-400 transition-colors text-sm line-clamp-1">
                        {movie.title}
                      </h4>
                      <p className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1.5 font-mono uppercase">
                        <span>{movie.year}</span>
                        <span>•</span>
                        <span>{movie.duration}</span>
                      </p>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                        {movie.description}
                      </p>
                    </div>

                    <div className="border-t border-zinc-900 pt-3 mt-4 flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono text-amber-500/90 tracking-wide truncate max-w-[85px]">{movie.genre}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {movie.associatedEventId && onGoToTicketing && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onGoToTicketing(movie.associatedEventId);
                            }}
                            className="text-[9px] text-sky-400 hover:text-sky-300 flex items-center gap-1 font-mono transition-colors uppercase cursor-pointer bg-sky-950/20 hover:bg-sky-950/40 border border-sky-900/30 px-1.5 py-0.5 rounded"
                            title="Acheter un billet de cinéma en salle pour ce film"
                          >
                            Billet <Ticket className="w-2.5 h-2.5 text-sky-400" />
                          </button>
                        )}
                        <button
                          onClick={() => handlePlayMovie(movie)}
                          className="text-[10px] text-zinc-400 group-hover:text-white flex items-center gap-1 font-mono transition-colors uppercase cursor-pointer"
                        >
                          Visualiser <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Filmmaker Context Area showing conditional pro movie submissions form */}
      <div id="pro-filmmaker-catalogue-area" className="pt-8 border-t border-zinc-900">
        {userType === "professionnel" ? (
          <div className="bg-gradient-to-b from-[#0e0e0e] to-[#040404] border border-zinc-850 rounded-2xl p-6 md:p-8 relative overflow-hidden space-y-8 animate-fade-in">
            {/* Decors */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-zinc-950 rounded-full blur-xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/20 text-[9px] font-bold text-amber-500 font-mono tracking-widest uppercase rounded">
                  <Clapperboard className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Espace Producteur & Réalisateur
                </div>
                <h3 className="text-xl md:text-2xl font-serif italic text-white font-semibold">Diffusion Directe aux Spectateurs</h3>
                <p className="text-xs text-zinc-400 font-sans font-light">
                  Envoyez vos œuvres d'art pour les diffuser instantanément sur CinéCI Côte d'Ivoire. Suivi et persistence complète du catalogue en temps réel.
                </p>
              </div>

              {onToggleUserType && (
                <button
                  type="button"
                  onClick={() => onToggleUserType("spectateur")}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 hover:text-white border border-zinc-800 text-zinc-400 text-xs font-mono transition-all font-bold rounded cursor-pointer self-start"
                >
                  ◀ Repasser en Mode Visiteur
                </button>
              )}
            </div>

            {/* Submissions Alerts */}
            {submissionSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs font-mono flex items-start gap-3 animate-fade-in" id="submission-success-toast">
                <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider text-emerald-300">Film Publié & En Ligne ! 🎥</p>
                  <p className="text-[10.5px] text-zinc-350 font-sans leading-relaxed">
                    Votre long-métrage a été encodé avec succès sur nos serveurs à Yamoussoukro et Bassam. Le public peut dès maintenant le visualiser, le noter ou l'incorporer à ses favoris en retournant directement au catalogue général ci-dessus !
                  </p>
                </div>
              </div>
            )}

            {/* Pro Upload Simulator overlay */}
            {isUploading ? (
              <div className="bg-black/90 rounded-xl border border-amber-500/20 p-8 text-center space-y-6 animate-fade-in" id="upload-simulator-overlay">
                <div className="flex justify-center relative">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-500/30 animate-spin absolute" />
                  <div className="w-16 h-16 rounded-full border-2 border-t-amber-500 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
                  </div>
                </div>

                <div className="space-y-2 max-w-md mx-auto">
                  <span className="text-xs font-mono text-amber-500 font-extrabold uppercase tracking-widest block font-bold text-center">Processeur de Diffusion CinéCI</span>
                  <p className="text-sm font-bold text-white uppercase font-mono tracking-wider">{uploadProgress}% complété</p>
                  <p className="text-xs text-zinc-400 font-mono italic animate-pulse h-8 leading-relaxed">
                    {uploadStep}
                  </p>
                </div>

                <div className="w-full max-w-sm mx-auto bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                  <div 
                    className="bg-gradient-to-r from-amber-600 to-amber-400 h-full transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[9.5px] text-zinc-500 font-mono uppercase tracking-widest text-center">
                  Merci de ne pas fermer cette fenêtre pendant le cryptage et l'analyse du signal...
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form column */}
                <form onSubmit={handleProSubmitFilm} className="lg:col-span-7 space-y-6" id="pro-upload-form">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
                    <Tv className="text-amber-500 w-4 h-4" /> 1. Métadonnées de l'Œuvre Cinématographique
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="space-y-1.5">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Titre National</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Ex: Les Larmes du Comoé"
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white placeholder-zinc-650 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Réalisateur / Producteur</label>
                      <input
                        type="text"
                        required
                        value={newDirector}
                        onChange={(e) => setNewDirector(e.target.value)}
                        placeholder="Votre nom"
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white placeholder-zinc-650 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Catégorie / Genre</label>
                      <select
                        value={newGenre}
                        onChange={(e) => setNewGenre(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-850 text-zinc-300 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option>Drame</option>
                        <option>Comédie</option>
                        <option>Action</option>
                        <option>Fantastique</option>
                        <option>Série</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Durée de la projection</label>
                      <input
                        type="text"
                        required
                        value={newDuration}
                        onChange={(e) => setNewDuration(e.target.value)}
                        placeholder="Ex: 1h 45min"
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white placeholder-zinc-650 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5 font-mono">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Langue Audio originale</label>
                      <select
                        value={newLanguage}
                        onChange={(e) => setNewLanguage(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-850 text-zinc-300 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option>Français / Dioula</option>
                        <option>Baoulé & Français</option>
                        <option>Sénoufo</option>
                        <option>Bété & Dioula</option>
                        <option>Français National</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Année</label>
                      <input
                        type="number"
                        required
                        value={newYear}
                        onChange={(e) => setNewYear(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold">Casting & Acteurs Phares</label>
                      <input
                        type="text"
                        required
                        value={newCast}
                        onChange={(e) => setNewCast(e.target.value)}
                        placeholder="Ex: Gohou Michel, Ray Reboul, Akissi Delta..."
                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white placeholder-zinc-650 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-zinc-400 uppercase tracking-wider block font-bold font-mono">Type d'accès autorisé</label>
                      <div className="grid grid-cols-3 gap-2.5 pt-1">
                        {[
                          { val: "public", label: "Accès libre pour Tous", desc: "VOD Gratuit public" },
                          { val: "premium", label: "Membres Club uniquement", desc: "Abonnement requis" },
                          { val: "ticket", label: "Ticket Virtuel requis", desc: "Séance payante 2 000F" }
                        ].map((acc) => (
                          <button
                            key={acc.val}
                            type="button"
                            onClick={() => setNewAccessType(acc.val as any)}
                            className={`p-2 rounded border text-left flex flex-col justify-between cursor-pointer transition-all text-xs font-mono ${
                              newAccessType === acc.val 
                                ? "bg-amber-500/10 border-amber-500 text-amber-400 font-extrabold"
                                : "bg-[#0b0b0b] border-zinc-850 text-zinc-500 hover:border-zinc-800"
                            }`}
                          >
                            <span className="text-[10px] uppercase font-mono tracking-wide">{acc.label}</span>
                            <span className="text-[8px] font-mono text-zinc-500 block mt-1">{acc.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-mono">
                    <label className="text-zinc-400 uppercase tracking-wider block font-bold">Synopsis Artistique professionnel</label>
                    <textarea
                      required
                      rows={3}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Résumez la narration principale ainsi que votre note d'intention artistique pour capter l'intérêt des distributeurs et spectateurs..."
                      className="w-full px-3 py-2 bg-[#0a0a0a] border border-zinc-805 text-white placeholder-zinc-655 text-xs rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  {/* 2. Drag and drop dual sections */}
                  <div className="space-y-4 pt-1" id="pro-drag-drop-compartments">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
                      <UploadCloud className="text-amber-500 w-4 h-4" /> 2. Dépôt des Fichiers Médias Autorisés
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Drop poster */}
                      <div 
                        onDragEnter={handlePosterDrag}
                        onDragOver={handlePosterDrag}
                        onDragLeave={handlePosterDrag}
                        onDrop={handlePosterDrop}
                        onClick={() => document.getElementById("poster-file-input")?.click()}
                        className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center min-h-[140px] cursor-pointer transition-all ${
                          dragOverPoster 
                            ? "bg-amber-500/10 border-amber-500 scale-99" 
                            : selectedPosterPreview 
                              ? "bg-[#0c0c0c] border-zinc-800" 
                              : "bg-[#080808] border-zinc-850 hover:bg-zinc-900/35 hover:border-zinc-800"
                        }`}
                        id="poster-drop-area"
                      >
                        <input 
                          type="file" 
                          id="poster-file-input" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handlePosterSelect}
                        />
                        {selectedPosterPreview ? (
                          <div className="space-y-2 w-full flex flex-col items-center">
                            <div className="w-14 h-16 rounded overflow-hidden shadow-lg border border-zinc-800 shrink-0">
                              <img src={selectedPosterPreview} alt="Affiche" className="w-full h-full object-cover" />
                            </div>
                            <div className="text-center">
                              <span className="text-[10px] font-mono font-bold text-white block max-w-[145px] truncate">{selectedPosterFile?.name || "Affiche chargée"}</span>
                              <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-widest block font-black text-center">Prêt pour envoi</span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <Image className="w-6 h-6 text-zinc-500 mx-auto" />
                            <p className="text-[10px] font-mono font-bold text-zinc-300">AFFICHE DE L'ŒUVRE</p>
                            <p className="text-[8.5px] font-mono text-zinc-500 leading-relaxed text-center">Glisser-déposer ou cliquer pour choisir (JPG, PNG)</p>
                          </div>
                        )}
                      </div>

                      {/* Drop video */}
                      <div 
                        onDragEnter={handleVideoDrag}
                        onDragOver={handleVideoDrag}
                        onDragLeave={handleVideoDrag}
                        onDrop={handleVideoDrop}
                        onClick={() => document.getElementById("video-file-input")?.click()}
                        className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center min-h-[140px] cursor-pointer transition-all ${
                          dragOverVideo 
                            ? "bg-sky-500/10 border-sky-500 scale-99" 
                            : selectedVideoFile 
                              ? "bg-zinc-900/40 border-emerald-500/40" 
                              : "bg-[#080808] border-zinc-850 hover:bg-zinc-900/35 hover:border-zinc-800"
                        }`}
                        id="video-drop-area"
                      >
                        <input 
                          type="file" 
                          id="video-file-input" 
                          accept="video/*" 
                          className="hidden" 
                          onChange={handleVideoSelect}
                        />
                        {selectedVideoFile ? (
                          <div className="space-y-2">
                            <FileVideo className="w-6 h-6 text-emerald-400 mx-auto animate-bounce" />
                            <div className="text-center">
                              <span className="text-[10px] font-mono font-bold text-white block max-w-[170px] truncate">{selectedVideoFile.name}</span>
                              <span className="text-[8px] font-mono text-zinc-450 uppercase tracking-wider block">
                                {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} Mo • Format Détecté
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <FileVideo className="w-6 h-6 text-zinc-500 mx-auto" strokeWidth={1.5} />
                            <p className="text-[10px] font-mono font-bold text-zinc-300 font-mono tracking-wide">FICHIER DU FILM</p>
                            <p className="text-[8.5px] font-mono text-zinc-500 leading-relaxed font-sans text-center">Fichier cinéma maître (MP4, MKV jusqu'à 8 Go)</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black font-extrabold uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 active:scale-97 rounded"
                  >
                    <UploadCloud className="w-4 h-4 text-current animate-bounce shrink-0" /> Lancer la Certification & Diffusion Directe
                  </button>
                </form>

                {/* Right management column */}
                <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-zinc-900 lg:pl-6">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-zinc-900 pb-2">
                    <Globe className="text-amber-500 w-4 h-4" /> Vos Productions Publiées ({movies.filter(m => m.id.startsWith("sub-")).length})
                  </h4>

                  {movies.filter(m => m.id.startsWith("sub-")).length === 0 ? (
                    <div className="p-8 text-center bg-zinc-950/20 rounded-xl border border-dashed border-zinc-900 space-y-2.5">
                      <Film className="w-8 h-8 text-zinc-700 mx-auto" strokeWidth={1} />
                      <div className="space-y-1">
                        <p className="text-xs text-zinc-400 font-bold font-mono uppercase">Aucun film hébergé pour l'instant</p>
                        <p className="text-[10px] text-zinc-500 font-sans leading-relaxed text-center">
                          Utilisez l'éditeur de gauche pour uploader votre toute première production. Vos films d'auteur s'afficheront instantanément dans cette section ainsi que sur le catalogue général !
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1" id="uploaded-films-list flex flex-col">
                      {movies.filter(m => m.id.startsWith("sub-")).map((movie) => (
                        <div 
                          key={movie.id} 
                          className="bg-[#0b0b0b] border border-zinc-900 p-3 flex gap-3 rounded-lg hover:border-zinc-800 transition-all relative group"
                        >
                          <div className="w-14 h-16 rounded overflow-hidden shrink-0 bg-zinc-950 border border-zinc-900">
                            <img src={movie.cover} alt={movie.title} className="w-full h-full object-cover" />
                          </div>

                          <div className="flex-1 space-y-1.5 min-w-0">
                            <div className="space-y-0.5 animate-fade-in">
                              <h5 className="text-xs font-bold text-[#fafafa] uppercase truncate">{movie.title}</h5>
                              <p className="text-[9.5px] text-zinc-500 font-mono tracking-wider uppercase">
                                {movie.genre} • {movie.duration} • {movie.year}
                              </p>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1 text-[9px] text-emerald-400 font-bold font-mono">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                                DIFFUSÉ (EN LIGNE)
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  const updated = movies.filter(m => m.id !== movie.id);
                                  setMovies(updated);
                                }}
                                className="text-[10px] text-red-400 hover:text-red-350 flex items-center gap-1 font-mono hover:bg-red-500/10 px-1.5 py-0.5 rounded transition-all cursor-pointer border border-transparent hover:border-red-900/30"
                                title="Supprimer et retirer du catalogue public"
                              >
                                <Trash2 className="w-3 h-3" /> RETIRER
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-850 space-y-3 text-zinc-400 text-[11px] font-sans leading-relaxed">
                    <div className="flex gap-2 items-start text-amber-500 font-bold uppercase font-mono text-[10.5px]">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" /> Charte de Transparence CinéCI
                    </div>
                    <p>
                      Les distributeurs s'engagent à respecter l'intégrité intellectuelle et d'acquitter les taxes de redistribution nationale du BURIDA. Tout signalement abusif entraîne le gel temporaire du versement des redevances.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Suggest option to switch to Pro for spectators */
          <div className="bg-[#0b0b0b] border border-zinc-900 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden animate-fade-in" id="spectator-onboarding-panel">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/2 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-1.5 max-w-xl">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-500 block font-bold">Portefeuille & Outils Cinéastes</span>
              <h4 className="text-base font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Clapperboard className="text-amber-500 w-4 h-4 shrink-0" /> Vous êtes Producteur ou Réalisateur ?
              </h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed font-sans font-light font-light leading-relaxed">
                Basculez votre compte en mode <strong className="text-white text-bold">Cinéaste Professionnel</strong> pour accéder au portail d'auto-publication sécurisée, uploader vos films d'auteur par drag-and-drop, simuler l'encodage HLS adaptatif et observer vos œuvres directement à l'affiche dans notre catalogue public.
              </p>
            </div>
            
            {onToggleUserType && (
              <button
                type="button"
                onClick={() => onToggleUserType("professionnel")}
                className="px-5 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-extrabold uppercase text-[10.5px] tracking-widest font-mono cursor-pointer transition-all active:scale-97 shadow-lg shadow-amber-500/5 whitespace-nowrap rounded"
              >
                Activer l'Espace Producteur Pro
              </button>
            )}
          </div>
        )}
      </div>

      {/* Unified Video & Theater Modal */}
      {activeMovie && isPlaying && (
        <div id="video-theater-modal" className="fixed inset-0 z-55 bg-black/95 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-950 w-full max-w-4xl rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl relative" id="theater-box">
            
            {/* Header / Title bar of Modal */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-900 bg-zinc-950">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-amber-500 block">LECTEUR COOPERATIF CINÉCI</span>
                <h4 className="text-base md:text-lg font-bold text-white">{activeMovie.title}</h4>
              </div>
              <button 
                id="close-theater-btn"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveMovie(null);
                }}
                className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Section */}
            <div className="relative aspect-video bg-black flex items-center justify-center border-b border-zinc-900">
              <video
                ref={videoRef}
                id="cinema-video-player"
                src={activeMovie.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
                poster={activeMovie.cover}
              />
            </div>

            {/* Movie details and stats section */}
            <div className="p-6 md:p-8 space-y-6 bg-zinc-950">
              <div className="flex flex-col md:flex-row gap-6 justify-between">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {activeMovie.genre}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono">{activeMovie.year}</span>
                    <span className="text-xs text-zinc-500 font-mono">{activeMovie.duration}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {activeMovie.description}
                  </p>

                  {activeMovie.associatedEventId && onGoToTicketing && (
                    <div className="mt-4 p-4 bg-sky-950/20 border border-sky-900/30 rounded-xl space-y-3 animate-fade-in" id="modal-cinema-booking-prompt">
                      <div className="flex items-start gap-2.5">
                        <Ticket className="w-4 h-4 text-sky-400 shrink-0 mt-0.5 animate-pulse" />
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-widest text-sky-450 block font-bold">Séance physique en Salle</span>
                          <p className="text-[11px] text-zinc-400 mt-0.5 font-sans leading-relaxed">
                            Envie d'une expérience immersive totale ? Des billets de cinéma pour assister à la projection de <strong className="text-white">"{activeMovie.title}"</strong> sont disponibles sur nos écrans partenaires.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onGoToTicketing(activeMovie.associatedEventId!);
                          setIsPlaying(false);
                          setActiveMovie(null);
                        }}
                        className="w-full py-2 bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-black font-extrabold uppercase text-[10px] tracking-wider font-mono cursor-pointer transition-all active:scale-97 text-center rounded flex items-center justify-center gap-1.5 shadow"
                      >
                        <Ticket className="w-3.5 h-3.5 text-current" /> Réserver mon Billet en Salle de Cinéma (3 500 FCFA)
                      </button>
                    </div>
                  )}
                </div>

                <div className="w-full md:w-60 shrink-0 space-y-4 text-xs font-mono border-t md:border-t-0 md:border-l border-zinc-900 pt-4 md:pt-0 md:pl-6 text-zinc-400">
                  <div>
                    <span className="text-zinc-600 block text-[10px] uppercase">RÉALISATEUR</span>
                    <span className="text-amber-500 font-bold">{activeMovie.director}</span>
                  </div>
                  <div>
                    <span className="text-zinc-600 block text-[10px] uppercase">ACTEURS PRINCIPAUX</span>
                    <ul className="list-disc list-inside space-y-0.5 text-zinc-300 mt-1">
                      {activeMovie.cast.map((actor: string, idx: number) => (
                        <li key={idx}>{actor}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex items-center gap-3 bg-zinc-900/50 p-3 rounded-lg border border-zinc-900">
                    <Star className="w-4 h-4 fill-current text-yellow-400" />
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase font-mono">NOTE DU PUBLIC</span>
                      <span className="text-sm font-bold text-white">
                        {getMovieAverageRating(activeMovie.id, activeMovie.rating)} / 5
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Reviews & Ratings Section */}
            <div className="p-6 md:p-8 border-t border-zinc-900 bg-zinc-950/20 max-h-[460px] overflow-y-auto space-y-6">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Star className="text-amber-500 w-4 h-4 fill-current" />
                  Critiques et Évaluations ({getMovieReviewCount(activeMovie.id)})
                </h4>
                <div className="flex items-center gap-1.5 text-xs text-amber-500 font-mono">
                  <span className="text-[10px] text-zinc-500">Moyenne :</span>
                  <span className="font-bold text-white text-sm bg-zinc-900 px-2 py-0.5 border border-zinc-800 rounded">
                    {getMovieAverageRating(activeMovie.id, activeMovie.rating)} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* List of existing comments/reviews */}
                <div className="md:col-span-7 space-y-4 max-h-[300px] overflow-y-auto pr-2 space-y-3" id="reviews-list-container">
                  {reviews.filter(r => r.movieId === activeMovie.id).length === 0 ? (
                    <div className="text-center py-10 bg-[#0c0c0c]/40 border border-dashed border-zinc-900 p-6 text-zinc-550 text-xs font-mono leading-relaxed">
                      Aucun avis n'a encore été publié pour ce film du catalogue CinéCI. Soyez le premier à partager votre critique !
                    </div>
                  ) : (
                    reviews.filter(r => r.movieId === activeMovie.id).map((rev) => (
                      <div key={rev.id} className="bg-zinc-900/50 p-4 border border-zinc-900 rounded-xl space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs font-bold text-white block">{rev.userName}</span>
                            <span className="text-[9px] text-[#888] font-mono">{rev.dateStr}</span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((starIdx) => (
                              <Star 
                                key={starIdx} 
                                className={`w-3 h-3 ${starIdx <= rev.rating ? "fill-current text-yellow-500" : "text-zinc-800"}`} 
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                          {rev.reviewText}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Submit review form */}
                <div className="md:col-span-5 bg-zinc-900/30 p-5 border border-zinc-900 rounded-xl space-y-4 h-fit">
                  <h5 className="text-[10px] uppercase font-bold text-zinc-300 font-mono tracking-wider">
                    Évaluer et donner mon avis
                  </h5>

                  <div className="space-y-3 text-xs">
                    {/* Interactive Star rating selector */}
                    <div className="space-y-1.5 bg-zinc-900/60 p-3 rounded border border-zinc-900">
                      <label className="text-zinc-500 text-[10px] uppercase font-mono font-bold block">Sélectionnez la note :</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starIdx) => (
                          <button
                            key={starIdx}
                            type="button"
                            onClick={() => setUserRating(starIdx)}
                            className="p-1 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                          >
                            <Star 
                              className={`w-5 h-5 ${
                                starIdx <= userRating 
                                  ? "fill-current text-yellow-500" 
                                  : "text-zinc-850 hover:text-yellow-500"
                              }`} 
                            />
                          </button>
                        ))}
                        <span className="text-[10.5px] text-yellow-500 font-mono ml-2 font-bold">{userRating} étoiles</span>
                      </div>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-500 uppercase">Votre Nom / Pseudo</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Amadou Yao"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0c0c] border border-zinc-850 text-white text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-500 uppercase">Votre Commentaire</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Qu'avez-vous pensé du jeu des acteurs de la MACA ou d'Abobo, de l'ambiance ?"
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        className="w-full px-3 py-2 bg-[#0c0c0c] border border-zinc-850 text-white text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddReview(activeMovie.id)}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black text-[10px] font-mono font-bold uppercase tracking-widest transition-all cursor-pointer rounded-lg shadow-lg shadow-amber-500/10"
                    >
                      Enregistrer ma Critique
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
