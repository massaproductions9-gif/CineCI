/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StreamingMovie, TalentProfile, CrowdfundProject, TicketEvent, LegalArticle, ForumPost } from "./types";

export const initialMovies: StreamingMovie[] = [
  {
    id: "m1",
    title: "La Nuit des Rois",
    cover: "https://m.media-amazon.com/images/M/MV5BMzdjYTk5MWUtYTM4OC00NWZmLWFlYzUtNDI2YThjOWNkNGFlXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_FMjpg_UX1000_.jpg",
    duration: "1h 33min",
    genre: "Drame / Fantastique",
    year: 2020,
    director: "Philippe Lacôte",
    description: "Un jeune homme est envoyé à la MACA, la célèbre prison de Côte d'Ivoire au cœur de la forêt. À son arrivée, il est désigné par le chef des détenus comme le nouveau 'Roman' : il doit raconter une histoire sous peine de mort lors du rituel de la lune rouge.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-cinematic-shot-of-a-man-walking-in-slow-motion-41804-large.mp4",
    premium: false,
    rating: 4.8,
    cast: ["Bakary Koné", "Steve Tientcheu", "Rasmané Ouédraogo"],
    trending: true,
    associatedEventId: "e4"
  },
  {
    id: "m2",
    title: "Le Gendarme d'Abobo",
    cover: "https://m.media-amazon.com/images/M/MV5BMjcxYzA4OTYtNjc3YS00YWU5LWIzYTUtMGNlMTM0ZGJjYThhXkEyXkFqcGdeQXVyMjg0MTI5NzI@._V1_FMjpg_UX1000_.jpg",
    duration: "1h 55min",
    genre: "Comédie / Action",
    year: 2019,
    director: "Anton Vassil",
    description: "Gohou, gendarme farfelu mais patriote acharné en Côte d'Ivoire, se retrouve muté dans la commune d'Abobo. Entre bavures héroïques et situations rocambolesques, il tente de faire régner la loi ivoirienne.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-police-car-sirens-flashing-on-the-street-4500-large.mp4",
    premium: true,
    rating: 4.6,
    cast: ["Michel Gohou", "Ray Reboul", "Le Magnific"],
    trending: true,
    associatedEventId: "e3"
  },
  {
    id: "m3",
    title: "Ma Famille (Saison Légendaire)",
    cover: "https://www.a-free-can.com/WebRoot/LaPoste/Shops/box20155/5BF5/E736/7E64/255C/1460/0A0C/0512/8B75/DVD_ma-famille_15.jpg",
    duration: "26min / Épisode",
    genre: "Série / Comédie de société",
    year: 2002,
    director: "Akissi Delta",
    description: "Plongez dans les déboires amoureux, familiaux et financiers du couple Bohiri et Delta, une satire culte de la vie familiale ivoirienne qui a conquis l'Afrique entière.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-cheerful-family-playing-with-confetti-at-home-43093-large.mp4",
    premium: false,
    rating: 4.9,
    cast: ["Michel Bohiri", "Akissi Delta", "Amélie Wabehi"],
    trending: true,
    associatedEventId: "e6"
  },
  {
    id: "m4",
    title: "Kamissa",
    cover: "https://m.media-amazon.com/images/M/MV5BMGUyNmMyZTYtNTM4Yy00MDkxLTg4NzctYzkzODMwODMxMGVjXkEyXkFqcGdeQXVyMjg0MTI5NzI@._V1_FMjpg_UX1000_.jpg",
    duration: "1h 45min",
    genre: "Drame social",
    year: 2018,
    director: "Guy Kalou",
    description: "Kamissa, une lycéenne de bonne famille brillante et aimée, tombe enceinte à quelques mois du baccalauréat. Ce film brise les tabous autour de la sexualité et de l'éducation en milieu scolaire ivoirien.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-young-woman-looking-thoughtful-by-window-41584-large.mp4",
    premium: true,
    rating: 4.5,
    cast: ["Guy Kalou", "Victoire Kouadio", "Ines de Laure"],
    trending: false,
    associatedEventId: "e7"
  },
  {
    id: "m5",
    title: "Run",
    cover: "https://m.media-amazon.com/images/M/MV5BMjMzODU0NTkxMF5BMl5BanBnXkFtZTgwNTM0MTkxMjE@._V1_FMjpg_UX1000_.jpg",
    duration: "1h 40min",
    genre: "Drame / Thriller",
    year: 2014,
    director: "Philippe Lacôte",
    description: "Run s'enfuit... Il vient de tuer le Premier ministre de son pays. Pour cela, il a dû prendre le visage d’un autre. Un voyage onirique et poignant à travers l'histoire récente tumultueuse de la Côte d'Ivoire.",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-running-on-isolated-forest-road-4595-large.mp4",
    premium: true,
    rating: 4.7,
    cast: ["Abdoul Karim Konaté", "Isaach de Bankolé", "Reine Sali"],
    trending: false,
    associatedEventId: "e5"
  }
];

export const initialTalents: TalentProfile[] = [
  {
    id: "t1",
    name: "Awa Sanogo",
    role: "Acteur",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
    bio: "Révélée lors de la NISA 2022, je suis spécialisée dans les rôles dramatiques et les thrillers d'action. Formation au Conservatoire national de Côte d'Ivoire (INSAAC). Pratique du jeu de rôle physique et bilingue Français/Anglais.",
    skills: ["Jeu dramatique", "Combat scénique", "Improvisation", "Doublage de voix"],
    videoCv: "https://assets.mixkit.co/videos/preview/mixkit-woman-smiling-and-talking-at-camera-40078-large.mp4",
    experienceYears: 6,
    verified: true,
    contactEmail: "awa.sanogo@cineci.ci",
    portfolio: [
      { projectTitle: "Le Pari Ivoirien", role: "Rôle Principal (Amina)", year: 2023 },
      { projectTitle: "Sous l'Ombre des Cayor", role: "Second Rôle", year: 2021 }
    ]
  },
  {
    id: "t2",
    name: "Yao Franck Koffi",
    role: "Réalisateur",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    bio: "Diplômé de l'ESAV, je réalise des documentaires engagés et des longs-métrages de fiction ancrés dans la réalité urbaine éburnéenne. Lauréat du Clap d'Ivoire 2021 section documentaire.",
    skills: ["Réalisation cinématographique", "Direction d'acteurs", "Écriture de synopsis", "Storyboarding"],
    videoCv: "https://assets.mixkit.co/videos/preview/mixkit-man-recording-video-with-professional-camera-22923-large.mp4",
    experienceYears: 10,
    verified: true,
    contactEmail: "franck.koffi@cineci.ci",
    portfolio: [
      { projectTitle: "Les Enfants du Plateau", role: "Réalisateur & Scénariste", year: 2022 },
      { projectTitle: "Gnanman-Gnanman", role: "Réalisateur", year: 2019 }
    ]
  },
  {
    id: "t3",
    name: "Mariam Diarra",
    role: "Scénariste",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400",
    bio: "Passionnée par la narration africaine moderne. J'écris des dialogues percutants mêlant le nouchi ivoirien au français académique pour capter la vraie voix du peuple ivoirien.",
    skills: ["Écriture de scénario", "Conception de dialogues", "Bible de série", "Re-writing expert"],
    videoCv: "https://assets.mixkit.co/videos/preview/mixkit-writer-working-on-his-workspace-34208-large.mp4",
    experienceYears: 5,
    verified: false,
    contactEmail: "mariam.diarra@cineci.ci",
    portfolio: [
      { projectTitle: "Fidèle à Abobo (Série)", role: "Créatrice & Scénariste", year: 2023 },
      { projectTitle: "L'Arnaque Élastique", role: "Co-Scénariste", year: 2021 }
    ]
  },
  {
    id: "t4",
    name: "Cédric Toualy",
    role: "Directeur de Photo",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
    bio: "Magicien de la lumière en Côte d'Ivoire. Je travaille avec des caméras RED et ARRI Alexa pour sculpter les peaux sombres et capturer les magnifiques couchers de soleil de la lagune Ébrié.",
    skills: ["Cadrage complexe", "Étalonnage numérique", "Gestion de l'éclairage de nuit", "Équipement Steadicam"],
    videoCv: "https://assets.mixkit.co/videos/preview/mixkit-photographer-adjusting-his-camera-settings-39958-large.mp4",
    experienceYears: 8,
    verified: true,
    contactEmail: "cedric.toualy@cineci.ci",
    portfolio: [
      { projectTitle: "La Nuit des Rois", role: "Cadreur Lumière Additionnelle", year: 2020 },
      { projectTitle: "Une Nuit à Treichville", role: "Directeur de la Photographie", year: 2022 }
    ]
  }
];

export const initialProjects: CrowdfundProject[] = [
  {
    id: "p1",
    title: "Le Bal poussière d'Adjamé",
    director: "Inza Sylla",
    targetAmount: 15000000, // FCFA
    raisedAmount: 9450000,
    synopsis: "Un hommage comico-dramatique au grand classique du cinéma ivoirien. L'histoire retrace la vie d'un maquis d'Adjamé menacé de démolition, où les destins des musiciens, des commerçants et d'un promoteur immobilier s'entrechoquent.",
    cover: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=600",
    deadline: "30 Juin 2026",
    backersCount: 142,
    budgetBreakdown: [
      { item: "Location de matériel 4K (Caméras/Lumières)", cost: 5000000 },
      { item: "Cachets des acteurs principaux", cost: 4000000 },
      { item: "Décors et régie à Adjamé", cost: 3500000 },
      { item: "Post-production & Étalonnage", cost: 2500000 }
    ],
    perks: [
      { levelName: "Ami du Cinéma 🇨🇮", minAmount: 10000, description: "Mention de votre nom au générique de fin + Invitation à la projection privée en Côte d'Ivoire." },
      { levelName: "Producteur Associé 🥉", minAmount: 100000, description: "Accompagnement VIP sur une journée du tournage, accès aux rushes exclusifs et déjeuner avec le réalisateur." },
      { levelName: "Coproduction Élite 👑", minAmount: 500000, description: "Crédit officiel de Producteur Associé au début du film, invitation VIP à l'avant-première nationale au Majestic Prime, et droit de vote sur le montage final." }
    ]
  },
  {
    id: "p2",
    title: "La Légende d'Abla Pokou (Live Action)",
    director: "Amina Doukouré",
    targetAmount: 35000000,
    raisedAmount: 18200000,
    synopsis: "Une adaptation épique en prises de vues réelles de la légendaire reine baoulé Pokou, sacrifiant son fils unique pour sauver son peuple et l'aider à traverser le fleuve Comoé. Un grand pas vers le cinéma historique ivoirien à grand budget.",
    cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=600",
    deadline: "15 Octobre 2026",
    backersCount: 284,
    budgetBreakdown: [
      { item: "Costumes d'époque & Parures Royales", cost: 10000000 },
      { item: "Effets Spéciaux VFX (La traversée du fleuve)", cost: 12000000 },
      { item: "Régie historique et autorisations (Comoé)", cost: 8000000 },
      { item: "Campagne de distribution panafricaine", cost: 5000000 }
    ],
    perks: [
      { levelName: "Baoulé Noble 🌾", minAmount: 15000, description: "Affiche officielle signée par la réalisatrice + Lien de streaming HD en avant-première." },
      { levelName: "Sceau Royal ⚜️", minAmount: 150000, description: "Un costume d'ornement Baoulé fait main utilisé sur le tournage + Invitation au gala de charité à l'Hôtel Ivoire." }
    ]
  }
];

export const initialEvents: TicketEvent[] = [
  {
    id: "e1",
    title: "Nuit Ivoirienne du 7e Art (NISA 2026)",
    type: "Festival",
    date: "14 Juin 2026",
    time: "19:00",
    venue: "Palais des Congrès, Sofitel Hôtel Ivoire, Cocody, Côte d'Ivoire",
    price: 25000,
    description: "Le grand gala de remise des prix du cinéma ivoirien. Célébrez les meilleurs réalisateurs, acteurs et techniciens de l'année. Tapis rouge, cocktail VIP, et projection exclusive du film d'ouverture en présence du ministre de la Culture.",
    banner: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&q=80&w=850",
    totalSeats: 120,
    occupiedSeats: ["A1", "A2", "B1", "B2", "C10", "D5", "D6", "F4", "F5"]
  },
  {
    id: "e2",
    title: "Masterclass de Réalisation avec Philippe Lacôte",
    type: "Masterclass",
    date: "28 Mai 2026",
    time: "14:00",
    venue: "Institut National Supérieur des Arts et de l'Action Culturelle (INSAAC), Cocody",
    price: 5000,
    description: "Comment diriger des acteurs amateurs en milieu carcéral et construire une fable onirique moderne ? Philippe Lacôte (réalisateur de Run et La Nuit des Rois) partage ses astuces techniques de découpage et de scénarisation.",
    banner: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=850",
    totalSeats: 60,
    occupiedSeats: ["A3", "A4", "A5", "C2", "C3", "E1", "E2"]
  },
  {
    id: "e3",
    title: "Séance Cinéma : 'Le Gendarme d'Abobo' avec Michel Gohou",
    type: "Séance Cinéma",
    date: "05 Juin 2026",
    time: "20:30",
    venue: "Cinéma Majestic Prima, Marcory, Côte d'Ivoire",
    price: 3500,
    description: "Riez aux éclats en famille lors d'une projection publique géante de la comédie culte avec Michel Gohou et toute la clique d'Abidjan. Séance spéciale d'échange d'après-projection et fous rires garantis.",
    banner: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&q=80&w=850",
    totalSeats: 80,
    occupiedSeats: ["A1", "A2", "B1", "B2", "B3", "H1", "H2", "H3", "H4"]
  },
  {
    id: "e4",
    title: "Séance Standard : 'La Nuit des Rois' de Philippe Lacôte",
    type: "Séance Cinéma",
    date: "Quotidien (Sélections Mai/Juin)",
    time: "18:00 & 21:00",
    venue: "Multiplexe Majestic Sococé, Deux Plateaux, Abidjan",
    price: 3500,
    description: "Profitez d'un tarif grand public pour assister au chef-d'œuvre récompensé au festival de Venise et sélectionné aux Oscars. Une fresque envoûtante au cœur de la prison de la MACA où la parole sauve des vies.",
    banner: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&q=80&w=850",
    totalSeats: 100,
    occupiedSeats: ["A5", "A6", "C1", "C2", "D4", "G8", "G9"]
  },
  {
    id: "e5",
    title: "Avant-première VIP Exclusive : 'Run' de Philippe Lacôte",
    type: "Avant-première",
    date: "10 Juin 2026",
    time: "19:40",
    venue: "Majestic Horizon Pathé, Zone 4, Abidjan",
    price: 15000,
    description: "Projection de prestige de Run, œuvre phare ivoirienne. Suivez des scènes cultes d'action et d'émotions avec l'équipe de production présente sur les rives de la lagune Ébrié. Un cocktail VIP d'honneur offert.",
    banner: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=850",
    totalSeats: 70,
    occupiedSeats: ["A1", "A2", "F6", "F7", "H5"]
  },
  {
    id: "e6",
    title: "Saison Rétrospective : Chefs-d'œuvre de 'Ma Famille'",
    type: "Projection Spéciale",
    date: "Tous les dimanches de Juin",
    time: "16:00",
    venue: "Cinéma Numérique Ambulant, Grand-Bassam",
    price: 2000,
    description: "Redécouvrez les épisodes fondateurs restaurés en haute définition de la saga mythique d'Akissi Delta et Michel Bohiri, suivi d'une causerie sur la conservation du patrimoine télévisuel national.",
    banner: "https://images.unsplash.com/photo-1505686994434-e3cc5abf1330?auto=format&fit=crop&q=80&w=850",
    totalSeats: 150,
    occupiedSeats: ["A3", "A4", "B10", "C12", "C13"]
  },
  {
    id: "e7",
    title: "Projection Spéciale Scolaire : 'Kamissa' de Guy Kalou",
    type: "Projection Spéciale",
    date: "25 Juin 2026",
    time: "10:00 & 14:00",
    venue: "Salle Anoumabo, Palais de la Culture d'Abidjan, Treichville",
    price: 3000,
    description: "Projection conférence-débat exceptionnelle du classique dramatique 'Kamissa', animée par Guy Kalou. À destination de tous les lycéens d'Abidjan pour échanger librement et briser les tabous scolaires.",
    banner: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=850",
    totalSeats: 110,
    occupiedSeats: ["A10", "E5", "E6", "F4", "F8"]
  }
];

export const legalArticles: LegalArticle[] = [
  {
    id: "l1",
    title: "Définition de l'Œuvre Cinématographique Ivoirienne",
    category: "Code du Cinéma",
    reference: "Loi N° 2014-426, Article 3",
    summary: "Détermine les critères obligatoires d'éligibilité pour qu'un film soit considéré comme 100% ivoirien afin de prétendre aux fonds d'aide d'État (FONSIC).",
    contentText: "Sont reconnues comme œuvres de nationalité ivoirienne, les œuvres cinématographiques ou audiovisuelles réalisées par des personnes physiques de nationalité ivoirienne ou par des personnes morales ivoiriennes dont les dirigeants et la majorité du capital est détenu par des ivoiriens, employant des techniciens et comédiens majoritairement ivoiriens ou ressortissants d'États de la CEDEAO, et tournées pour l'essentiel sur le territoire national."
  },
  {
    id: "l2",
    title: "Dépôts et Droits d'Auteur Audiovisuels (BURIDA)",
    category: "Droit d'Auteur",
    reference: "Décret d'application BURIDA, Chapitre II",
    summary: "Régit la protection automatique des œuvres contre le piratage et l'obligation de redevance pour les espaces publics (maquis, hôtels, télévisions).",
    contentText: "Toute œuvre du 7e art réalisée ou diffusée en Côte d'Ivoire doit faire l'objet d'un dépôt légal auprès de l'Office National du Cinéma et d'une déclaration au BURIDA (Bureau Ivoirien du Droit d'Auteur). Les diffuseurs s'engagent à reverser 4,5% des recettes d'exploitation commerciale au titre des droits patrimoniaux, redistribués annuellement aux auteurs, réalisateurs, compositeurs et scénaristes."
  },
  {
    id: "l3",
    title: "Procedure d'Octroi de l'Autorisation Immédiate de Tournage",
    category: "Autorisation de Tournage",
    reference: "Directives de Côte d'Ivoire Cinema 2023",
    summary: "Règles pour obtenir le feu vert officiel pour filmer en Côte d'Ivoire et à l'intérieur du pays, évitant la confiscation de matériel par les autorités.",
    contentText: "Toute production commerciale cinématographique ou institutionnelle doit soumettre, au minimum 15 jours ouvrés avant le début des prises de vues, un dossier d'autorisation à Côte d'Ivoire Cinema comprenant : le scénario complet, la liste de l'équipe technique, les dates et lieux de tournage prévus. Le permis délivré est gratuit pour les étudiants de l'INSAAC et soumis à une taxe proportionnelle pour les productions étrangères."
  },
  {
    id: "l4",
    title: "Fonds de Soutien à l'Industrie Cinématographique (FONSIC)",
    category: "Décrets & Subventions",
    reference: "Ordonnance Présidentielle de Financement du 7e Art",
    summary: "Détails du budget d'aide publique annuel alloué aux projets méritants d'Afrique de l'Ouest.",
    contentText: "Le FONSIC (Fonds de Soutien de l'Industrie Cinématographique) subventionne les projets d'écriture, de développement, de production et de post-production d'œuvres cinématographiques de qualité. Le montant maximum alloué par projet s'élève à 40 000 000 FCFA pour un long-métrage et 10 000 000 FCFA pour un court-métrage ou un documentaire de recherche."
  },
  {
    id: "l5",
    title: "Décret sur l'e-Cinema et la Diffusion Numérique Simultanée",
    category: "Code du Cinéma",
    reference: "Décret Exécutif N° 2026-118, Article 12",
    summary: "Consacre la légalité de d'accès à la salle depuis n'importe où sur le territoire national en simultané pour les spectateurs actifs.",
    contentText: "En application des directives de numérisation de la culture nationale, tout exploitant de salle de cinéma agréé d'Abidjan ou de Côte d'Ivoire est autorisé à proposer des sessions de diffusion virtuelle simultanée (e-Cinema Direct) facilitant l'intégration des spectateurs géographiquement éloignés. Le statut de spectateur actif décerne à l'utilisateur enregistré le droit d'interagir en temps réel avec la salle physique au travers de retransmissions acoustiques et visuelles synchronisées frame-accurate."
  }
];

export const initialForumPosts: ForumPost[] = [
  {
    id: "fp1",
    title: "L'évolution du Nouchi dans le cinéma ivoirien : Force ou Limite ?",
    content: "En écrivant mes scénarios, je me pose constamment cette question. Le nouchi ivoirien apporte une authenticité incroyable, comme dans 'Le Gendarme d'Abobo'. Mais est-ce que cela ne freine pas notre exportation vers d'autres publics francophones hors d'Afrique ? Comment équilibrer l'authenticité locale et l'accessibilité internationale ?",
    category: "Technique & Scénario",
    authorName: "Yao Franck Koffi",
    authorAvatar: "Y",
    authorRole: "Réalisateur PRO",
    authorEmail: "franck.koffi@cineci.ci",
    date: "14/05/2026",
    likes: 24,
    likedBy: ["mariam.diarra@cineci.ci"],
    tags: ["Nouchi", "Scénario", "Exportation", "Identité"],
    associatedMovieId: "m2",
    replies: [
      {
        id: "fr11",
        authorName: "Mariam Diarra",
        authorAvatar: "M",
        authorRole: "Scénariste PRO",
        authorEmail: "mariam.diarra@cineci.ci",
        content: "C'est une force totale ! Le public international recherche l'authentique. Regardez comment le pidgin nigérian ou le créole se sont imposés via l'Afrobeats et Nollywood. Il faut juste que nos sous-titrages soient extrêmement qualitatifs et capturent l'esprit de la phrase plutôt que la traduction littérale.",
        date: "14/05/2026 à 11:20",
        likes: 12
      },
      {
        id: "fr12",
        authorName: "Amandine Koffi",
        authorAvatar: "A",
        authorRole: "Spectateur",
        authorEmail: "amandine.koffi@cineci.ci",
        content: "Je suis d'accord avec Mariam. En tant que spectatrice, si je regarde un film ivoirien où tout le monde parle un français trop soutenu et artificiel dans les rues d'Adjamé, je perds immédiatement le fil. Le cinéma doit refléter la vraie vie !",
        date: "14/05/2026 à 14:05",
        likes: 8
      },
      {
        id: "fr13",
        authorName: "Cédric Toualy",
        authorAvatar: "C",
        authorRole: "Directeur de Photo PRO",
        authorEmail: "cedric.toualy@cineci.ci",
        content: "Le nouchi donne aussi un rythme verbal très particulier qui influence la manière de monter le film. Il y a une musicalité 100% ivoirienne. Pour moi, c'est ce qui fait notre signature visuelle et sonore.",
        date: "15/05/2026 à 09:12",
        likes: 5
      }
    ]
  },
  {
    id: "fp2",
    title: "Financer un court-métrage indépendant en Côte d'Ivoire : FONSIC ou Crowdfunding ?",
    content: "Pour les jeunes cinéastes qui veulent réaliser leur premier film court, obtenir une subvention officielle du FONSIC est très long et ultra-compétitif. Pensez-vous qu'une campagne de financement participatif locale ou auprès de la diaspora (comme sur notre onglet Financement) est plus réaliste pour réunir un budget de 2 à 4 millions FCFA ?",
    category: "Production & Financement",
    authorName: "Awa Sanogo",
    authorAvatar: "A",
    authorRole: "Actrice PRO",
    authorEmail: "awa.sanogo@cineci.ci",
    date: "18/05/2026",
    likes: 18,
    likedBy: [],
    tags: ["Court-métrage", "FONSIC", "Crowdfunding", "Production"],
    associatedMovieId: "p1",
    replies: [
      {
        id: "fr21",
        authorName: "Yao Franck Koffi",
        authorAvatar: "Y",
        authorRole: "Réalisateur PRO",
        authorEmail: "franck.koffi@cineci.ci",
        content: "Pour un budget inférieur à 5 millions FCFA, le crowdfunding est nettement plus réactif. Le FONSIC demande des structures juridiques lourdes et des mois d'attente. Avec le crowdfunding, si tu as des acteurs connus ou un concept fort, tu peux mobiliser les internautes très vite en vendant des contreparties (invitations privées, nom au générique).",
        date: "18/05/2026 à 16:30",
        likes: 9
      },
      {
        id: "fr22",
        authorName: "Mariam Diarra",
        authorAvatar: "M",
        authorRole: "Scénariste PRO",
        authorEmail: "mariam.diarra@cineci.ci",
        content: "Absolument. De plus, faire du crowdfunding prouve au FONSIC plus tard que ton projet a déjà une communauté bien engagée. C'est un excellent tremplin !",
        date: "19/05/2026 à 10:15",
        likes: 7
      }
    ]
  },
  {
    id: "fp3",
    title: "Critique de 'La Nuit des Rois' : Quelle claque visuelle !",
    content: "Je viens de revoir 'La Nuit des Rois' de Philippe Lacôte ici sur CinéCI. Je reste sans voix devant l'interprétation théâtrale de Bakary Koné (Roman) et la justesse de Steve Tientcheu. Mais ce qui me marque le plus, c'est le traitement de la lumière pendant les rituels de la lune rouge à la MACA. C'est digne des plus grands classiques mondiaux. Qu'en avez-vous pensé ?",
    category: "Débats & Critiques",
    authorName: "Jean-Marc Akré",
    authorAvatar: "J",
    authorRole: "Spectateur",
    authorEmail: "jean.marc@gmail.com",
    date: "22/05/2026",
    likes: 31,
    likedBy: ["awa.sanogo@cineci.ci", "cedric.toualy@cineci.ci"],
    tags: ["La Nuit des Rois", "Philippe Lacôte", "Critique", "MACA"],
    associatedMovieId: "m1",
    replies: [
      {
        id: "fr31",
        authorName: "Cédric Toualy",
        authorAvatar: "C",
        authorRole: "Directeur de Photo PRO",
        authorEmail: "cedric.toualy@cineci.ci",
        content: "C'est un régal pour les yeux ! Le traitement des peaux sombres sous les lumières colorées (rouge/bleu) est d'un haut niveau technique. Ils ont travaillé en lumière naturelle atténuée pour les scènes de jour et avec d'immenses réflecteurs pour sculpter les formes dans l'obscurité. Chapeau bas à l'équipe caméra.",
        date: "22/05/2026 à 19:40",
        likes: 15
      },
      {
        id: "fr32",
        authorName: "Awa Sanogo",
        authorAvatar: "A",
        authorRole: "Actrice PRO",
        authorEmail: "awa.sanogo@cineci.ci",
        content: "Au-delà de la lumière, la direction d'acteurs de Lacôte est magistrale. C'est du théâtre grec transposé au sein d'une prison moderne ivoirienne. Ce mélange de conte traditionnel choral et de réalisme carcéral brut est d'une originalité folle.",
        date: "23/05/2026 à 08:33",
        likes: 11
      }
    ]
  },
  {
    id: "fp4",
    title: "Recherche Technicien Son équipé pour tournage de Web-Série en Juin",
    content: "Bonjour les professionnels ! Nous préparons une web-série humoristique de 10 épisodes appelée 'Les Maquisards de Zone 4'. Le tournage aura lieu principalement en intérieur (maquis) à Marcory. Nous recherchons activement un Ingénieur du son équipé de micros cravates HF et d'une perche propre. Rémunération décente assurée s'il y a du sérieux. Envoyez vos profils ou vos références !",
    category: "Annonces & Castings",
    authorName: "Guy Kalou",
    authorAvatar: "G",
    authorRole: "Réalisateur PRO",
    authorEmail: "guy.kalou@cineci.ci",
    date: "23/05/2026",
    likes: 14,
    likedBy: [],
    tags: ["Recrutement", "Marcory", "WebSérie", "Ingénieur Son"],
    replies: [
      {
        id: "fr41",
        authorName: "Koffi Amédée",
        authorAvatar: "K",
        authorRole: "Ingénieur du Son",
        authorEmail: "amedee.sound@gmail.com",
        content: "Très intéressé ! J'ai une mixette Zoom F8n Pro, 4 kits HF Sennheiser G4 et un micro perche Rode NTG5. J'ai sonorisé deux courts-métrages à Cocody l'an dernier. Je vous contacte en DM avec mes démos.",
        date: "23/05/2026 à 15:44",
        likes: 6
      }
    ]
  }
];

