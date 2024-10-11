const content = require('../content');
const express = require('express');
const supertest = require('supertest');
const Quiz = require('../../models/Quiz');
const quizData = require('../../models/tests/quizData');
const opentdb = require('open-trivia-db');
const User = require('../../models/User');

describe('Verify proctor API', () => {
    beforeEach(() => {
        // Create server app
        app = express();

        // Enable json parsing
        app.use(express.json());

        // mock session middleware including mock user data
        const fakeSessionMidleware = (req, res, next) => {
            req.user = {
                username: 'TestAdmin',
                userType: 'regular'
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
    });

    return

});
