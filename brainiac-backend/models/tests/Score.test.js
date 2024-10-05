const Score = require('../Score');
const Quiz = require('../Quiz');
const User = require('../User');
const quizData = require('./quizData');

describe('Validate Score Schema', () => {
    const validQuizContents = quizData.validQuizContents;
    it('should create a quiz and log a score for it, then delete both the score and the quiz', async () => {
        const newQuiz = new Quiz(validQuizContents);
        await newQuiz.save();
        const quiz_id = newQuiz._id;
        const user_id = await User.findOne()._id;
        const newScore = new Score({
            user: user_id,
            quiz: quiz_id,
            score: 100
        })
        await newScore.save();
        const score_id = newScore._id;
        await Score.findByIdAndDelete(score_id);
        await Quiz.findByIdAndDelete(quiz_id);
    })
});