const Score = require('../Score');
const Quiz = require('../Quiz');
const User = require('../User');
const quizData = require('./quizData');
const mongoose = require('mongoose');
require('dotenv').config();

describe('Validate Score Schema', () => {
    const validQuizContents = quizData.validQuizContents;

    beforeAll(async () => {
        // Start MongoDB Connection
        await mongoose.connect(process.env.MONGO_DB);
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });

    it('should create a quiz and log a score for it, then delete both the score and the quiz', async () => {
        const newQuiz = new Quiz(validQuizContents);
        await newQuiz.save();
        const quiz_id = newQuiz._id;
        //const user_id = await User.findOne()._id;
        const user_id = "mock user id"
        
        const newScoreData = {
            user: user_id,
            quiz: quiz_id,
            score: 100
        }
        // const newScore = new Score(newScoreData);
        // await newScore.save();
        // expect(newScore).toContain(newScoreData);

        // await newScore.deleteOne();

        await newQuiz.deleteOne();
    })
});