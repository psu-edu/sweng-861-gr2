const express = require("express");
const userComp = require('../components/user');
const proctorComp = require('../components/proctor');
const ProctorState = require('../models/ProctorState');
const User = require('../models/User');
const Score = require('../models/Score');
const Quiz = require('../models/Quiz');
const winston = require('winston');


// Setup logging
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    defaultMeta: { service: 'proctor-api' },
    transports: [
        //
        // - Write all logs with importance level of `error` or higher to `error.log`
        //   (i.e., error, fatal, but not other levels)
        //
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        //
        // - Write all logs with importance level of `info` or higher to `combined.log`
        //   (i.e., fatal, error, warn, and info, but not trace)
        //
        new winston.transports.File({ filename: 'combined.log' }),
    ],
});
  
  //
  // If we're not in production then log to the `console` with the format:
  // `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
  //
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: winston.format.simple(),
    }));
}

// API Endpoints
const router = express.Router();

// Begin Quiz Endpoint
router.post('/quiz', userComp.isAuthenticated, async (req, res) => {
    try {
        logger.info('API Endpoint Hit: Begin Quiz')
        // Check if there is a quiz for today
        const quiz = await proctorComp.getTodaysQuiz()
        console.log(quiz)
        if (!quiz) {
            logger.warn('Could not find a quiz for todays date')
            return res.status(404).json({ error: 'There is no quiz available for today' });
        }

        // Begin Quiz
        var proctor = await proctorComp.beginQuiz(req.user._id, quiz._id);
        if (!proctor) {
            logger.error('Could not find or create ProctorState');
            return res.status(500).json({ error: 'Failed to find or create a ProctorState' });
        }
        console.log(proctor);
        await proctor.populate('quiz');
        logger.info('Returning quiz info to ' + req.user.username)
        res.status(200).json({
            proctor: {
                currentQuestion: proctor.currentQuestion,
                currentScore: proctor.currentScore,
                state: proctor.state
            },
            quiz: {
                _id: proctor.quiz._id,
                date: proctor.quiz.date,
                category: proctor.quiz.category,
                numQues: proctor.quiz.questions.length
            }
        })
    } catch (error) {
        logger.error('Internal error encountered while processing Begin Quiz endpoint:' + error.message)
        res.status(500).json({ error: error.message })
    }
});

// Request Question Endpoint
router.post('/question', userComp.isAuthenticated, async (req, res) => {
    try {
        logger.info('API Endpoint Hit: Request Question')
        // Check if there is a quiz for today
        const quiz = await proctorComp.getTodaysQuiz()
        if (!quiz) {
            logger.warn('Could not find a quiz for todays date')
            return res.status(404).json({ error: 'There is no quiz available for today' });
        }

        // See if a proctor state exists for this user today
        var proctor = await ProctorState.findOne({ user: req.user._id, quiz: quiz._id });
        if (!proctor) {
            logger.warn('User has not started a quiz today')
            return res.status(400).json({ error: 'User has not started a quiz today' });
        }

        // see if quiz is completed already
        if (proctor.state == 'Complete') {
            logger.warn('User has already completed todays quiz')
            res.status(429).json({
                proctor: {
                    currentQuestion: proctor.currentQuestion,
                    currentScore: proctor.currentScore,
                    state: proctor.state
                }
            })
        }

        // get current question
        var { proctor, question } = await proctorComp.getQuestion(proctor);
        if (!question) {
            logger.error('Could not find question');
            return res.status(500).json({ error: 'Could not find question' });
        }

        // return the question to the requester 
        res.status(200).json({ 
            proctor: {
                currentQuestion: proctor.currentQuestion,
                currentScore: proctor.currentScore,
                state: proctor.state
            }, 
            question 
        });

    } catch (error) {
        logger.error('Internal error encountered while processing Request Question endpoint:' + error.message)
        res.status(500).json({ error: error.message })
    }
});

// Answer Question Endpoint
router.post('/answer', userComp.isAuthenticated, async (req, res) => {
    try {
        logger.info('API Endpoint Hit: Answer Question')
        // Check if there is a quiz for today
        const quiz = await proctorComp.getTodaysQuiz()
        if (!quiz) {
            logger.warn('Could not find a quiz for todays date')
            return res.status(404).json({ error: 'There is no quiz available for today' });
        }

        // See if a proctor state exists for this user today
        var proctor = await ProctorState.findOne({ user: req.user._id, quiz: quiz._id });
        if (!proctor) {
            logger.warn('User has not started a quiz today')
            return res.status(400).json({ error: 'User has not started a quiz today' });
        }

        // Get values from request body
        const question_id = req.body.id;
        const answerSubmitted = req.body.answer;

        // Check, score, and record answer
        var { proctor, answer } = await proctorComp.answerQuestion(proctor, question_id, answerSubmitted);

        // Respond to request
        res.status(200).json({ 
            proctor: {
                currentQuestion: proctor.currentQuestion,
                currentScore: proctor.currentScore,
                state: proctor.state
            }, 
            answer 
        });

    } catch (error) {
        logger.error('Internal error encountered while processing Answer Question endpoint:' + error.message)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router;
