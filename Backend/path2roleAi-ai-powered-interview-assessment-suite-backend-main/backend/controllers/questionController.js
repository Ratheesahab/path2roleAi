const { db } = require('../config/db');

// @desc    Add additional question to an existing session
exports.addQuestionsToSession = async (req, res) => {
    try {
        const { sessionId, questions } = req.body;
        if (!sessionId || !questions || !Array.isArray(questions)) {
            return res.status(400).json({ success: false, message: 'Invalid input data' });
        }

        const session = await db.sessions.findOne({ _id: sessionId });
        if (!session) {
            return res.status(404).json({ success: false, message: 'Session not found' });
        }

        // create new questions
        const createdQuestions = await Promise.all(
            questions.map(q => db.questions.insert({ 
                session: sessionId,
                question: q.question,
                answer: q.answer,
                createdAt: new Date()
            }))
        );

        // update session with new question IDs
        const newQuestionIds = createdQuestions.map(q => q._id);
        const updatedIds = [...(session.questions || []), ...newQuestionIds];
        await db.sessions.update({ _id: sessionId }, { $set: { questions: updatedIds } });

        res.status(201).json({ success: true, questions: createdQuestions, newCount: createdQuestions.length });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Toggle pin/unpin a question
exports.togglePinQuestion = async (req, res) => {
    try {
        const question = await db.questions.findOne({ _id: req.params.id });
        if (!question) {
            return res.status(404).json({ success: false, message: 'Question not found' });
        }

        const updated = await db.questions.update(
            { _id: req.params.id }, 
            { $set: { isPinned: !question.isPinned } },
            { returnUpdatedDocs: true }
        );

        res.status(200).json({ success: true, question: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }  
};

// @desc    Update note for a question
exports.updateQuestionNote = async (req, res) => {
    try {
        const { note } = req.body;
        const question = await db.questions.findOne({ _id: req.params.id });
        if (!question) {
            return res.status(404).json({ success: false, message: 'Question not found' });
        }

        const updated = await db.questions.update(
            { _id: req.params.id }, 
            { $set: { note: note || "" } },
            { returnUpdatedDocs: true }
        );

        res.status(200).json({ success: true, question: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }  
};

// @desc    Toggle completed/uncompleted status of a question
exports.toggleCompleteQuestion = async (req, res) => {
    try {
        const question = await db.questions.findOne({ _id: req.params.id });
        if (!question) {
            return res.status(404).json({ success: false, message: 'Question not found' });
        }

        const updated = await db.questions.update(
            { _id: req.params.id }, 
            { $set: { isCompleted: !question.isCompleted } },
            { returnUpdatedDocs: true }
        );

        res.status(200).json({ success: true, question: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get progress stats for a session
exports.getSessionProgress = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const questions = await db.questions.find({ session: sessionId });

        const total = questions.length;
        const completed = questions.filter(q => q.isCompleted).length;
        const remaining = total - completed;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        res.status(200).json({ success: true, total, completed, remaining, percentage });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};