const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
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
        topic: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String, // Markdown format
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Note", noteSchema);
