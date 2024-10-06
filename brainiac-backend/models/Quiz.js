require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_CONNECT_STRING);

const questionSchema = new mongoose.Schema({
    type:       { type: String, enum: ['boolean', 'multiple'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'ai'], required: true },
    category:   { type: String, required: true },
    question:   { type: String, required: true },
    answers:    [{ type: String, required: true }],
    solution:   { type: String, required: true }
})

const quizSchema = new mongoose.Schema({
    date: {type: Date, required: true, unique: true},
    category: { type: String, required: true},
    questions: [questionSchema]
})

const Quiz = mongoose.model('Quiz', quizSchema)
module.exports = Quiz;
