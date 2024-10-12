const content = require('../content');
const express = require('express');
const supertest = require('supertest');
const mongoose = require('mongoose');
const Quiz = require('../../models/Quiz');
const quizData = require('../../models/tests/quizData');
const opentdb = require('open-trivia-db');
const User = require('../../models/User');
require('dotenv').config();

describe('Verify content API', () => {
    
    beforeAll(async () => {
        // Start MongoDB Connection
        await mongoose.connect(process.env.MONGO_DB);
        // Create server app
        app = express();

        // Enable json parsing
        app.use(express.json());

        // mock session middleware including mock user data
        const fakeSessionMidleware = (req, res, next) => {
            req.user = {
                username: 'TestAdmin',
                userType: 'admin'
            };
            req.isAuthenticated = () => {
                return true;
            };
            next();
        }
        app.use(fakeSessionMidleware);

        // Mount content routes
        app.use('/content/', content);

        // start test app
        api = supertest(app)
    })

    afterAll(async () => {
        await mongoose.connection.close();
    });

    it('Should create and delete a quiz', async () => {
        // create a quiz
        const response = await api.post('/content/quiz')
            .send(quizData.validQuizContents);
        expect(response.status).toBe(200);

        // list all quizzes
        const response2 = await api.get('/content/quiz');
        expect(response2.body).toHaveProperty('quizzes');
        expect(response2.body.quizzes[0]).toHaveProperty('date', 'category', 'questions');

        // delete the created quiz
        const response3 = await api.delete('/content/quiz/' + response.body.quiz._id);
        expect(response3.status).toBe(204);
    });

    it("Should fetch a headline and create an AI generated quiz", async () => {
        const aiQuiz = await api.post("/content/quiz/generateAIQuestion");
        expect(aiQuiz).toHaveProperty("type");
    }, 10000);
  
    it('Should create an auto-generated quiz and delete it', async () => {
        const response = await api.post('/content/quiz/generate')
            .send({
                date: "2024/06/09",
                category: opentdb.Category.random(),
                numQues: 9
            });
        expect(response.status).toBe(200);
        const response2 = await api.delete('/content/quiz/' + response.body.quiz._id);
        expect(response2.status).toBe(204);
    }, 20000);
});
