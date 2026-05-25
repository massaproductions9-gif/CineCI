/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StreamingMovie {
  id: string;
  title: string;
  cover: string;
  duration: string;
  genre: string;
  year: number;
  director: string;
  description: string;
  videoUrl: string;
  premium: boolean;
  rating: number;
  cast: string[];
  trending?: boolean;
  reviews?: MovieReview[];
  associatedEventId?: string;
}

export interface MovieReview {
  id: string;
  movieId: string;
  userName: string;
  userEmail: string;
  rating: number; // 1-5 stars
  reviewText: string;
  dateStr: string;
}

export type TalentRole = "Acteur" | "Réalisateur" | "Scénariste" | "Directeur de Photo" | "Ingénieur du Son" | "Compositeur" | "Monteur";

export interface TalentProfile {
  id: string;
  name: string;
  role: TalentRole;
  avatar: string;
  bio: string;
  skills: string[];
  videoCv: string;
  experienceYears: number;
  portfolio: { projectTitle: string; role: string; year: number }[];
  verified: boolean;
  contactEmail: string;
}

export interface CrowdfundProject {
  id: string;
  title: string;
  director: string;
  targetAmount: number;
  raisedAmount: number;
  synopsis: string;
  cover: string;
  deadline: string;
  backersCount: number;
  budgetBreakdown: { item: string; cost: number }[];
  perks: { levelName: string; minAmount: number; description: string }[];
}

export type EventType = "Avant-première" | "Festival" | "Masterclass" | "Projection Spéciale" | "Séance Cinéma";

export interface TicketEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  time: string;
  venue: string;
  price: number;
  description: string;
  banner: string;
  totalSeats: number;
  occupiedSeats: string[]; // List of formats like "A3", "B5"
}

export interface LegalArticle {
  id: string;
  title: string;
  category: "Code du Cinéma" | "Droit d'Auteur" | "Autorisation de Tournage" | "Décrets & Subventions";
  reference: string;
  summary: string;
  contentText: string;
}

export interface RecruiterMessage {
  id: string;
  senderName: string;
  projectName: string;
  messageText: string;
  dateStr: string;
}

export interface TransactionRecord {
  id: string;
  type: "streaming" | "funding" | "ticketing";
  title: string;
  amount: number;
  date: string;
  status: "reussi" | "en_attente" | "echoue";
  gateway: string;
}

export interface UserAccount {
  type: "spectateur" | "professionnel";
  name: string;
  email: string;
  avatar: string;
  bookedTickets: { eventId: string; seat: string; qrCode: string; dateBooked: string }[];
  investments: { projectId: string; amount: number; dateInvested: string }[];
  createdProjects: string[]; // project ids
  messages: RecruiterMessage[];
  watchHistory?: string[];
  watchlist?: string[];
  transactions?: TransactionRecord[];
}

export interface ForumReply {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  authorEmail: string;
  content: string;
  date: string;
  likes: number;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: "Général" | "Débats & Critiques" | "Production & Financement" | "Annonces & Castings" | "Technique & Scénario";
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  authorEmail: string;
  date: string;
  likes: number;
  likedBy: string[]; // emails of users who liked
  replies: ForumReply[];
  tags: string[];
  associatedMovieId?: string; // Opt association with a film from database
}

