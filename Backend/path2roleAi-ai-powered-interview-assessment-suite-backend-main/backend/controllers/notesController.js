const { db } = require('../config/db');

// @desc    Get all notes for a user
const getNotes = async (req, res) => {
    try {
        const { sessionId } = req.query;
        if (!sessionId) return res.status(400).json({ message: 'sessionId is required' });
        const notes = await db.notes.find({ userId: req.user._id, sessionId }).sort({ updatedAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching notes', error: error.message });
    }
};

// @desc    Get notes by topic
const getNotesByTopic = async (req, res) => {
    try {
        const { topic } = req.params;
        const { sessionId } = req.query;
        if (!sessionId) return res.status(400).json({ message: 'sessionId is required' });
        const notes = await db.notes.find({ userId: req.user._id, topic, sessionId }).sort({ updatedAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching topic notes', error: error.message });
    }
};

// @desc    Create a new note
const createNote = async (req, res) => {
    try {
        const { topic, content, sessionId } = req.body;
        if (!topic || !content || !sessionId) {
            return res.status(400).json({ message: 'Topic, content, and sessionId are required' });
        }

        const savedNote = await db.notes.insert({
            userId: req.user._id,
            sessionId,
            topic,
            content,
            updatedAt: new Date()
        });

        res.status(201).json(savedNote);
    } catch (error) {
        res.status(500).json({ message: 'Server error creating note', error: error.message });
    }
};

// @desc    Update a note
const updateNote = async (req, res) => {
    try {
        const { topic, content } = req.body;
        const note = await db.notes.findOne({ _id: req.params.id });

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedNote = await db.notes.update(
            { _id: req.params.id },
            { $set: { topic: topic || note.topic, content: content || note.content, updatedAt: new Date() } },
            { returnUpdatedDocs: true }
        );

        res.status(200).json(updatedNote);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating note', error: error.message });
    }
};

// @desc    Delete a note
const deleteNote = async (req, res) => {
    try {
        const note = await db.notes.findOne({ _id: req.params.id });

        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }

        if (note.userId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await db.notes.remove({ _id: req.params.id });
        res.status(200).json({ message: 'Note removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting note', error: error.message });
    }
};

module.exports = {
    getNotes,
    getNotesByTopic,
    createNote,
    updateNote,
    deleteNote
};
