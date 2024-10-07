const express = require('express');
const content = require('../components/content');
const Quiz = require('../models/Quiz');
const User = require('../models/User')
const winston = require('winston');

// Setup logging
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    defaultMeta: { service: 'content-api' },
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

var router = express.Router();

// get all quizzes
router.get('/quiz', async (req, res, next) => {
    // TODO: add authentication check
    try {
        const quizzes = await Quiz.find();
        res.status(200).json({quizzes: quizzes});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// get specific quiz with id
router.get('/quiz/:id', async (req, res, next) => {
    // TODO: add authentication check
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ error: "Quiz Not Found"});
        res.status(200).json({ quiz: quiz });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// create a new quiz
router.post('/quiz', async (req, res, next) => {
    // TODO: add authentication check
    try {
        logger.info("API Endpoint Create Custom Quiz Hit." + req.body)
        const quiz = await content.createQuiz(req.body);
        if (!quiz) return res.status(404).json({ error: "Could not create quiz"});
        res.status(200).json({ quiz: quiz });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

// create a new auto-generated quiz
router.post('/quiz/generate', async (req, res, next) => {
    // TODO: add authentication check
    try {
        const { date, category, numQues } = req.body;
        const quiz = await content.generateQuiz(date, category, numQues);
        if (!quiz) return res.status(404).json({ error: "Could not generate quiz"});
        res.status(200).json({ quiz: quiz });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

// update a specific quiz by id
router.put('/quiz/:id', async (req, res, next) => {
    // TODO: add authentication check
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ error: "Quiz Not Found"});
        const updatedQuiz = await content.updateQuiz(req.params.id, req.body);
        if (!updatedQuiz) return res.status(404).json({ error: "Failed to update quiz"});
        res.status(200).json({ quiz: updatedQuiz });
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

// delete a specific quiz by id
router.delete('/quiz/:id', async (req, res, next) => {
    // TODO: add authentication check
    try {
        logger.info('API Endpoint Delete Quiz Hit')
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ error: "Quiz Not Found"});
        const deletedQuiz = await content.deleteQuiz(req.params.id);
        res.status(204).send();
    } catch (error) {
        logger.debug("Error while processing delete quiz endpoint: " + error.message)
        res.status(500).json({ error: error.message });
    }
})

module.exports = router;