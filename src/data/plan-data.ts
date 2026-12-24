export interface DailyTask {
  id: number;
  title: string;
  description: string;
}

export interface RoutineBlock {
  duration: string;
  title: string;
  description: string;
}

export interface RoadmapPhase {
  tag: string;
  title: string;
  items: string[];
}

export interface LevelInfo {
  level: number;
  name: string;
  minXp: number;
  rangeLabel: string;
  description: string;
}

export const DAILY_TASKS: DailyTask[] = [
  {
    id: 0,
    title: "Apprendre une technique",
    description: "Regarde un tutoriel ciblé et note une chose à reproduire.",
  },
  {
    id: 1,
    title: "Créer ou améliorer une vidéo",
    description: "Produis une vidéo courte ou améliore un ancien montage.",
  },
  {
    id: 2,
    title: "Faire une action commerciale",
    description:
      "Trouve des prospects, envoie des messages personnalisés ou relance un contact.",
  },
  {
    id: 3,
    title: "Mettre à jour ton suivi",
    description: "Note tes contacts, réponses, devis, clients et revenus.",
  },
  {
    id: 4,
    title: "Préparer demain",
    description: "Choisis une seule priorité concrète pour la prochaine session.",
  },
];

export const ROUTINE_BLOCKS: RoutineBlock[] = [
  {
    duration: "45 min",
    title: "Apprendre",
    description:
      "Une technique ciblée : montage, sous-titres, rythme, son ou export.",
  },
  {
    duration: "60 min",
    title: "Pratiquer",
    description:
      "Créer une vidéo, comparer, corriger et sauvegarder le résultat.",
  },
  {
    duration: "60 min",
    title: "Prospecter",
    description:
      "Identifier et contacter des entreprises avec un message personnalisé.",
  },
  {
    duration: "15 min",
    title: "Faire le bilan",
    description: "Mettre à jour tes chiffres et choisir la priorité de demain.",
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    tag: "Jours 1–7",
    title: "Apprendre les bases",
    items: [
      "Installer un outil de montage (CapCut, version gratuite si suffisante).",
      "Apprendre à couper, sous-titrer, rythmer et exporter en vertical.",
      "Faire un exercice vidéo de 20 à 40 secondes chaque jour.",
      "Utiliser uniquement des images et musiques autorisées.",
    ],
  },
  {
    tag: "Jours 8–14",
    title: "Créer le portfolio",
    items: [
      "Créer cinq démonstrations : restaurant, coiffure, artisan, produit et témoignage fictif clairement indiqué.",
      "Utiliser tes propres images, des contenus libres de droits ou autorisés.",
      "Présenter chaque exemple avec une courte explication.",
    ],
  },
  {
    tag: "Jours 15–30",
    title: "Prospecter",
    items: [
      "Commencer par les restaurants et commerces alimentaires indépendants.",
      "Chaque jour ouvré : trouver 10 établissements et repérer un point d’amélioration précis.",
      "Envoyer un message personnalisé et noter les réponses et relances.",
      "Objectif : portfolio prêt et premiers échanges commerciaux.",
    ],
  },
  {
    tag: "Jours 31–90",
    title: "Obtenir les premiers clients",
    items: [
      "Présenter une offre claire, avec périmètre, délai, retours inclus et prix.",
      "Obtenir un accord écrit avant de commencer.",
      "Livrer proprement, facturer et demander un avis si le client est satisfait.",
      "Cible de travail : chercher 2 à 3 clients réguliers d’ici 90 jours.",
    ],
  },
  {
    tag: "Mois 4–6",
    title: "Améliorer et fidéliser",
    items: [
      "Analyser le temps passé et la rentabilité par client.",
      "Améliorer le processus de livraison et la qualité.",
      "Demander des recommandations et tester une offre récurrente.",
      "Cible indicative : 4 à 6 clients si la capacité et la demande le permettent.",
    ],
  },
  {
    tag: "Mois 7–12",
    title: "Stabiliser l’activité",
    items: [
      "Conserver les clients rentables et ajuster les tarifs au travail réel.",
      "Formaliser les étapes, modèles et conditions de prestation.",
      "Suivre le chiffre d’affaires, les coûts, les cotisations et le bénéfice.",
      "Cible ambitieuse : 6 à 10 clients réguliers, sans sacrifier la qualité ni la santé.",
    ],
  },
];

export const LEVELS: LevelInfo[] = [
  {
    level: 1,
    name: "Débutant",
    minXp: 0,
    rangeLabel: "0 à 99 XP",
    description: "tu démarres.",
  },
  {
    level: 2,
    name: "Régulier",
    minXp: 100,
    rangeLabel: "100 à 299 XP",
    description: "tu construis l’habitude.",
  },
  {
    level: 3,
    name: "Créateur",
    minXp: 300,
    rangeLabel: "300 à 599 XP",
    description: "tu produis avec méthode.",
  },
  {
    level: 4,
    name: "Entrepreneur",
    minXp: 600,
    rangeLabel: "600 à 999 XP",
    description: "tu développes ton activité.",
  },
  {
    level: 5,
    name: "Bâtisseur",
    minXp: 1000,
    rangeLabel: "1 000 XP et plus",
    description: "tu tiens la distance.",
  },
];

export const DAILY_QUOTES: string[] = [
  "Un petit pas aujourd’hui, une belle évolution demain. ☕",
  "Tu n’as pas besoin d’être prêt : tu as besoin de commencer et de progresser.",
  "Un prospect contacté aujourd’hui peut devenir une opportunité demain.",
  "La discipline, c’est tenir une petite promesse faite à toi-même.",
  "Fais le travail, mesure le résultat, améliore le système.",
];

export const DEFAULT_PROSPECT_MESSAGE = `Bonjour,

Je me permets de vous contacter car j’ai découvert votre établissement et je pense qu’il serait possible de mieux mettre en valeur vos produits sur Instagram et TikTok.

Je réalise des montages de vidéos courtes pour les commerces : vidéos dynamiques, sous-titres et présentation des produits.

Si vous le souhaitez, je peux vous proposer une courte démonstration à partir d’images que vous m’autorisez à utiliser. Si le résultat vous plaît, nous pourrons discuter d’une prestation régulière.

Bonne journée !`;
