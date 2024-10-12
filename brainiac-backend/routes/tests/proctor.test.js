const proctor = require('../proctor');
const contentComp = require('../../components/content');
const userComp = require('../../components/user');
const mongoose = require('mongoose');
const express = require('express');
const supertest = require('supertest');
const moment = require('moment');
const Quiz = require('../../models/Quiz');
const quizData = require('../../models/tests/quizData');
const opentdb = require('open-trivia-db');
const User = require('../../models/User');
const userData = require('../../models/tests/userData');
const { JS_EXT_TO_TREAT_AS_ESM } = require('ts-jest');
require('dotenv').config();

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
};

describe('Verify proctor API', () => {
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
        const user = await User.findOne({ username: userData.validUserData1.username });

        // Create Test Quiz with today's date
        var quizContents = quizData.validQuizContents;
        quizContents.date = new Date();
        await contentComp.createQuiz(quizContents);

        // Create server app
        app = express();

        // Enable json parsing
        app.use(express.json());

        // mock session middleware including mock user data
        const fakeSessionMidleware = (req, res, next) => {
            req.user = user
            req.isAuthenticated = () => {
                return true;
            };
            next();
        }
        app.use(fakeSessionMidleware);

        // Mount proctor routes
        app.use('/proctor/', proctor);

        // start test app
        api = supertest(app)
        sleep(2000)
    });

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
        const startDate = moment(new Date()).startOf('day').toDate();
        const endDate = moment(new Date()).endOf('day').toDate();
        const quiz = await Quiz.findOne({ date: {
            $gte: startDate,
            $lte: endDate
        } })
        await contentComp.deleteQuiz(quiz._id);
        await mongoose.connection.close();
    });

    it('Should start taking a quiz', async () => {
        const response = await api.get('/proctor/quiz');
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('quiz');
        expect(response.body.quiz).toHaveProperty('_id', 'date', 'category', 'numQues');
    });

    it('Should return a question', async () => {
        const response = await api.get('/proctor/question');
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('question');
        expect(response.body.question).toHaveProperty('_id', 'type', 'difficulty', 'category', 'question', 'answers')
    });


    it('Should return answer correct and score', async () => {
        // get quiz
        const startDate = moment(new Date()).startOf('day').toDate();
        const endDate = moment(new Date()).endOf('day').toDate();
        const quiz = await Quiz.findOne({ date: {
            $gte: startDate,
            $lte: endDate
        } })
        const response = await api.post('/proctor/answer').send({
            id: quiz.questions[0]._id,
            answer: quiz.questions[0].solution
        })
        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('answer');
        expect(response.body.answer).toHaveProperty('correct', 'questionsRemaining', 'currentScore');
        expect(response.body.answer.currentScore > 0).toBe(true)
        expect(response.body.answer.questionsRemaining).toBe(3);
    })
});
