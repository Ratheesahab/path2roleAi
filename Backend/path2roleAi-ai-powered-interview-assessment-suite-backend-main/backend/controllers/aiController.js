const OpenAI = require('openai');
const { conceptExplainPrompt, ragQuestionAnswerPrompt } = require("../utils/prompts");
const { db } = require("../config/db");

// Initialize Groq client
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// @desc    Generate interview questions and answers using Groq (Llama 3)
// @route   POST /api/ai/generate-questions
// @access  Private
const generateInterviewQuestions = async (req, res) => {
    try {
        const { role, experience, topicsToFocus, numberOfQuestions, difficulty, sessionId } = req.body;

        // --- RAG IMPLEMENTATION (Local DB) ---
        let userNotesText = "";
        let knowledgeSourceText = "";
        if (sessionId) {
            try {
                const notes = await db.notes.find({ userId: req.user._id, sessionId });
                userNotesText = notes.map(n => n.content).join("\n\n");
                const sources = await db.knowledgeSources.find({ userId: req.user._id, sessionId });
                knowledgeSourceText = sources.map(s => `[Source: ${s.fileName}]\n${s.content || "Doc content"}`).join("\n\n");
            } catch (err) {
                console.error("RAG Error:", err);
            }
        }

        const contextData = { notes: userNotesText, documents: knowledgeSourceText };
        const prompt = ragQuestionAnswerPrompt(role, experience, topicsToFocus, numberOfQuestions, difficulty, contextData);

        // Call Groq API
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "You are an expert technical interviewer. Always respond with a valid JSON array of objects." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile", // Latest stable Llama model on Groq
            response_format: { type: "json_object" } // Groq supports JSON mode
        });

        const rawResponse = chatCompletion.choices[0].message.content;
        
        // Sometimes LLMs wrap JSON in a key, let's parse carefully
        let data = JSON.parse(rawResponse);
        
        // If the LLM returned { "questions": [...] } instead of just [...], extract it
        if (data.questions && Array.isArray(data.questions)) {
            data = data.questions;
        } else if (!Array.isArray(data)) {
            // Handle cases where it might be a single object or wrapped differently
            data = Object.values(data).find(val => Array.isArray(val)) || [data];
        }

        res.status(200).json(data);

    } catch (error) {
        console.error("Groq AI Error:", error);
        res.status(500).json({ message: "Failed to generate interview questions", error: error.message });
    }
};

// @desc    Generate concept explanation using Groq
// @route   POST /api/ai/generate-explanation
// @access  Private
const generateConceptExplanation = async (req, res) => {
    try {
        const { question } = req.body;
        const prompt = conceptExplainPrompt(question);

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Explain technical concepts clearly with code examples." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
        });

        const data = JSON.parse(chatCompletion.choices[0].message.content);
        res.status(200).json(data);
    } catch (error) {
        console.error("Groq Explanation Error:", error);
        res.status(500).json({ message: "Failed to generate explanation", error: error.message });
    }
};

module.exports = {
    generateInterviewQuestions,
    generateConceptExplanation,
};