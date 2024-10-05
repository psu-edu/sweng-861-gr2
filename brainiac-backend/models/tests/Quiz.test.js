const Quiz = require('../Quiz');
const quizData = require('./quizData');

describe('Verify Quiz Creation', () => {
    // load valid quiz contents from data file
    const validQuizContents = quizData.validQuizContents;
    
    it('should create and delete a quiz', async () => {
        const newQuiz = new Quiz(validQuizContents);
        await newQuiz.save();
        const id = newQuiz._id;
        await Quiz.findByIdAndDelete(id);
    });
});