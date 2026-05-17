const datastore = require('nedb-promises');
const path = require('path');

// Initialize local database files in the 'data' folder
const db = {
    users: datastore.create({ filename: path.join(__dirname, '../data/users.db'), autoload: true }),
    sessions: datastore.create({ filename: path.join(__dirname, '../data/sessions.db'), autoload: true }),
    notes: datastore.create({ filename: path.join(__dirname, '../data/notes.db'), autoload: true }),
    questions: datastore.create({ filename: path.join(__dirname, '../data/questions.db'), autoload: true }),
    knowledgeSources: datastore.create({ filename: path.join(__dirname, '../data/knowledge.db'), autoload: true })
};

const connectDB = async () => {
    console.log('🚀 File-Based Database connected (Offline Mode)');
    console.log('📂 Data is being saved to the /backend/data folder');
};

module.exports = { connectDB, db };