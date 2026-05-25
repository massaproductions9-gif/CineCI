/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of Google GenAI to handle missing keys gracefully
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY is not defined. Please add it via the Settings > Secrets menu in AI Studio.");
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// System instructions in French for a localized experience on Ivorian Cinema
const SYSTEM_INSTRUCTION = `
Tu es l'Assistant IA Officiel de CinéCI, la plateforme digitale nationale du 7e art ivoirien.
Ton rôle est de guider les spectateurs, investisseurs, acteurs et réalisateurs dans l'écosystème du cinéma en Côte d'Ivoire.

Directives de réponse :
1. Tu dois expliquer les données statistiques, guider sur le cadre juridique (BURIDA, FONSIC, COTE D'IVOIRE CINEMA), analyser de courts résumés ou synopsis pour conseiller les créateurs.
2. Tu es strictement INTERDIT de rédiger des scénarios ou des dialogues entiers (Pas de génération créative de dialogues ou scènes). Tu es uniquement un conseiller, analyste et outil de compréhension.
3. Exprime-toi de manière professionnelle, concise, accueillante et chaleureuse (légère touche culturelle ivoirienne de haut standing).
4. Fournis toujours des réponses formatées proprement en Markdown.
5. Si un utilisateur te demande un scénario, réponds poliment que tu es configuré pour analyser, structurer et perfectionner les synopsis ou d'un point de vue légal/financement, mais que tu ne rédiges pas de scénario créatif à sa place.
`;

// API routes FIRST
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Le paramètre 'messages' est requis sous forme de tableau." });
    }

    // Lazy initialization of Gemini client
    const aiInstance = getGeminiClient();

    // Transform chat messages to @google/genai structure
    // We map 'assistant' role to 'model' for the Gemini API
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const textOutput = response.text || "Désolé, je n'ai pas pu générer de réponse.";
    return res.json({ text: textOutput });
  } catch (error: any) {
    console.error("Erreur serveur Gemini:", error);
    // Return a structured response so client can handle the missing key beautifully
    return res.status(500).json({ 
      error: error.message || "Une erreur inattendue est survenue lors de la communication avec l'IA." 
    });
  }
});

// A small mock API to simulate talent contact messages & recruitment ping alerts
app.post("/api/talents/contact", (req, res) => {
  const { talentName, senderName, projectName, messageText } = req.body;
  if (!talentName || !senderName || !projectName || !messageText) {
    return res.status(400).json({ error: "Tous les champs sont requis." });
  }
  // Simply simulate success
  return res.json({ 
    success: true, 
    message: `Votre intérêt pour ${talentName} a été transmis avec succès. Le talent recevra votre message et vos informations sous 24h.` 
  });
});

// Serve Vite frontend
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CINÉCI SERVER] Running securely on port ${PORT}`);
  });
}

startServer();
