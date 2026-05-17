const fs = require('fs');
const path = require('path');
const { db } = require('../config/db');
const { extractText } = require('../utils/extractText');
const { chunkText, generateEmbedding } = require('../utils/ragUtils');

// @desc    Upload document, extract text, embed, and store
const uploadDocument = async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!req.file || !sessionId) {
            return res.status(400).json({ message: "File and sessionId are required." });
        }

        const filePath = req.file.path;
        const fileType = req.file.mimetype;
        const fileName = req.file.originalname;

        // 1. Extract raw text
        let extractedText = "";
        try {
            extractedText = await extractText(filePath, fileType);
        } catch (err) {
            return res.status(400).json({ message: "Failed to extract text from file.", error: err.message });
        }

        if (!extractedText || extractedText.trim().length === 0) {
            return res.status(400).json({ message: "No text could be extracted from the uploaded document." });
        }

        // 2. Chunk text
        const textChunks = chunkText(extractedText, 600); 

        // 3. Generate embeddings for each chunk
        const chunksWithEmbeddings = [];
        for (const chunk of textChunks) {
            if (chunk.trim().length > 0) {
                // Note: generateEmbedding might fail if Gemini is offline, adding a safeguard
                let embedding = [];
                try {
                    embedding = await generateEmbedding(chunk);
                } catch (e) {
                    console.log("Embedding failed, using empty array.");
                }
                chunksWithEmbeddings.push({
                    text: chunk,
                    embedding: embedding
                });
            }
        }

        // 4. Save to Local File Database
        const savedSource = await db.knowledgeSources.insert({
            userId: req.user._id,
            sessionId,
            fileName,
            fileType,
            extractedText,
            chunks: chunksWithEmbeddings,
            createdAt: new Date()
        });

        res.status(201).json({
            message: "File successfully uploaded and processed.",
            knowledgeSourceId: savedSource._id,
            fileName: savedSource.fileName
        });

    } catch (error) {
        console.error("Upload Document Error:", error);
        res.status(500).json({ message: "Server error during document upload.", error: error.message });
    }
};

// @desc    Get all uploaded documents for a user
const getUserKnowledgeSources = async (req, res) => {
    try {
        const { sessionId } = req.query;
        if (!sessionId) return res.status(400).json({ message: 'sessionId is required' });
        
        // Find local sources
        const sources = await db.knowledgeSources.find({ userId: req.user._id, sessionId });
        
        // Remove heavy fields manually to keep payload light
        const lightSources = sources.map(s => {
            const { chunks, extractedText, ...rest } = s;
            return rest;
        });

        res.status(200).json(lightSources.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
        res.status(500).json({ message: "Server error fetching knowledge sources.", error: error.message });
    }
}

// @desc    Delete a knowledge source
const deleteKnowledgeSource = async (req, res) => {
    try {
        const source = await db.knowledgeSources.findOne({ _id: req.params.id });
        if (!source) {
            return res.status(404).json({ message: "Knowledge source not found." });
        }
        
        if (source.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized" });
        }

        await db.knowledgeSources.remove({ _id: req.params.id });
        res.status(200).json({ message: "Knowledge source removed." });
    } catch (error) {
        res.status(500).json({ message: "Server error deleting source.", error: error.message });
    }
}

module.exports = {
    uploadDocument,
    getUserKnowledgeSources,
    deleteKnowledgeSource
};
