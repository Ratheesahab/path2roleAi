const mongoose = require("mongoose");

const chunkSchema = new mongoose.Schema({
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
});

const knowledgeSourceSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: true,
        },
        fileName: {
            type: String,
            required: true,
        },
        fileType: {
            type: String,
            required: true,
        },
        extractedText: {
            type: String,
            required: true,
        },
        chunks: [chunkSchema],
    },
    { timestamps: true }
);

module.exports = mongoose.model("KnowledgeSource", knowledgeSourceSchema);
