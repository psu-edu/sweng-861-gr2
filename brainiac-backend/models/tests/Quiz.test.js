const Quiz = require('../Quiz');
const quizData = require('./quizData');
const mongoose = require('mongoose');
require('dotenv').config();

describe('Verify Quiz Creation', () => {
    // load valid quiz contents from data file
    const validQuizContents = quizData.validQuizContents;
    
    beforeAll(async () => {
        // Start MongoDB Connection
        await mongoose.connect(process.env.MONGO_DB);
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });

    it('should create and delete a quiz', async () => {
        const newQuiz = new Quiz(validQuizContents);
        await newQuiz.save();
        const id = newQuiz._id;
        await newQuiz.deleteOne();
    });
});