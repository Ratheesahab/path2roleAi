const { db } = require('../config/db');

// @desc    Create a new session
exports.createSession = async (req, res) => {
    try {
        const { role, experience, topicsToFocus, description, difficulty, questions } = req.body;
        const userId = req.user._id;

        // Create the session first
        const session = await db.sessions.insert({
            user: userId,
            role,   
            experience,
            topicsToFocus,
            difficulty: difficulty || 'Medium',
            description,
            createdAt: new Date(),
            questions: []
        });

        // Insert questions and store their IDs
        const questionDocs = await Promise.all(
            questions.map(async (q) => {
                const question = await db.questions.insert({
                    session: session._id,
                    question: q.question,
                    answer: q.answer,
                    createdAt: new Date()
                });
                return question._id;
            })
        );

        // Update session with question IDs
        await db.sessions.update({ _id: session._id }, { $set: { questions: questionDocs } });
        session.questions = questionDocs;

        res.status(201).json({ success: true, session });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get session by ID
exports.getSessionById = async (req, res) => {
    try {
        const session = await db.sessions.findOne({ _id: req.params.id });
        if (!session) {
            return res.status(404).json({ success: false, message: 'Session not found' });
        }

        // Manually "populate" questions
        const questions = await db.questions.find({ session: session._id }).sort({ isPinned: -1, createdAt: 1 });
        session.questions = questions;

        res.status(200).json({ success: true, session });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get all sessions of the logged-in user
exports.getMySessions = async (req, res) => {
    try {
        const sessions = await db.sessions.find({ user: req.user._id }).sort({ createdAt: -1 });
        
        // Manually populate questions for each session
        const sessionsWithQuestions = await Promise.all(sessions.map(async (session) => {
            const questions = await db.questions.find({ session: session._id });
            return { ...session, questions };
        }));

        res.status(200).json(sessionsWithQuestions);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Delete a session by ID
exports.deleteSession = async (req, res) => {
    try {
        const session = await db.sessions.findOne({ _id: req.params.id });
        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        await db.questions.remove({ session: session._id }, { multi: true });
        await db.sessions.remove({ _id: session._id });

        res.status(200).json({ success: true, message: 'Session deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }  
};