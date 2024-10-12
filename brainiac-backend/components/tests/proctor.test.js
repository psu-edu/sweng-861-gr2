const mongoose = require('mongoose');
const userComp = require('../user');
const contentComp = require('../content');
const proctorComp = require('../proctor');
const User = require('../../models/User');
const userData = require('../../models/tests/userData');
const Quiz = require('../../models/Quiz');
const quizData = require('../../models/tests/quizData');
const Score = require('../../models/Score');
require('dotenv').config();

describe('Validate proctor component functions', () => {

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_DB);
        // Create Test User
        await userComp.createUser({
            body: {
                username: userData.validUserData1.username,
                password: userData.validUserData1.password,
                name: userData.validUserData1.name,
                userType: userData.validUserData1.userType
            }
        },
        {
            status: (code) => {
                return {
                    json: (message) => { return }
                }
            }
        });

        // Create Test Quiz
        await contentComp.createQuiz(quizData.validQuizContents);
    })

    afterAll(async () => {
        // Delete user and quiz
        const user = await User.findOne({ username: userData.validUserData1.username });
        await userComp.deleteUser({
            params: { id: user._id },
            isAuthenticated: () => {
                return true;
            },
            user: {
                _id: user._id,
                username: user.username
            }
        },
        {
            status: (code) => {
                return {
                    json: (message) => { return }
                }
            }
        })
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        await contentComp.deleteQuiz(quiz._id);
        await mongoose.connection.close();
    })
    
    it('Should start a quiz attempt', async () => {
        const user = await User.findOne({ username: userData.validUserData1.username });
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        const proctor = await proctorComp.beginQuiz(user._id, quiz._id);
        expect(proctor).toHaveProperty('user', 'quiz', 'currentQuestion', 'currentScore');
        expect(proctor.currentQuestion).toBe(0);
        expect(proctor.currentScore).toBe(0);
        expect(proctor.quiz).toHaveProperty('date')
    });

    it('Should return a question', async () => {
        const user = await User.findOne({ username: userData.validUserData1.username });
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        var proctor = await proctorComp.beginQuiz(user._id, quiz._id);
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        expect(question).toHaveProperty('_id', 'type', 'difficulty', 'category', 'question', 'answers')
        expect(proctor).toHaveProperty('questionStartTime')
        console.log(proctor)
    });

    it('Should return a correct answer and score', async () => {
        const user = await User.findOne({ username: userData.validUserData1.username });
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        var proctor = await proctorComp.beginQuiz(user._id, quiz._id);
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        var { proctor, answer } = await proctorComp.answerQuestion(proctor, question._id, quiz.questions[proctor.currentQuestion].solution);
        expect(proctor.questionStartTime).toBe(undefined);
        expect(answer.correct).toBe(true);
        expect(answer.currentScore > 0).toBe(true);
        expect(answer.questionsRemaining).toBe(3);
    });

    it('Should return an incorrect answer and same score', async () => {
        const user = await User.findOne({ username: userData.validUserData1.username });
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        var proctor = await proctorComp.beginQuiz(user._id, quiz._id);
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        const oldScore = proctor.currentScore;
        var { proctor, answer } = await proctorComp.answerQuestion(proctor, question._id, 'wrong answer');
        expect(proctor.questionStartTime).toBe(undefined);
        expect(answer.correct).toBe(false);
        expect(answer.currentScore > 0).toBe(true);
        expect(answer.currentScore).toBe(oldScore);
        expect(answer.questionsRemaining).toBe(2);
    });

    it('Should finish taking the quiz and get a Score document in the database', async () => {
        const user = await User.findOne({ username: userData.validUserData1.username });
        const quiz = await Quiz.findOne({ date: quizData.validQuizContents.date });
        var proctor = await proctorComp.beginQuiz(user._id, quiz._id);
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        var { proctor, answer } = await proctorComp.answerQuestion(proctor, question._id, quiz.questions[proctor.currentQuestion].solution);
        expect(answer.questionsRemaining).toBe(1);
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        var { proctor, answer } = await proctorComp.answerQuestion(proctor, question._id, quiz.questions[proctor.currentQuestion].solution);
        expect(answer.questionsRemaining).toBe(0);
        const score = await Score.findOne({ user: user._id, quiz: quiz._id })
        console.log(score);
        expect(score).toHaveProperty('_id', 'user', 'quiz', 'score');
        expect(score.score > 0).toBe(true);
    });
})