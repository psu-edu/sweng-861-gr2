const express = require("express");
const userComp = require('../components/user');
const proctorComp = require('../components/proctor');
const ProctorState = require('../models/ProctorState');
const User = require('../models/User');
const Score = require('../models/Score');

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
router.get('/quiz', userComp.isAuthenticated, (req, res) => {
    try {
        logger.info('API Endpoint Hit: Begin Quiz')
        // Check if there is a quiz for today
        quiz = Quiz.find({date: new Date()});
        if (!quiz) return res.status(404).json({ error: 'There is no quiz available for today' });

        // Begin Quiz
        var proctor = proctorComp.beginQuiz(req.user, quiz);
        if (!proctor) {
            logger.debug('Could not find or create ProctorState');
            return res.status(500).json({ error: 'Could not find or create ProctorState' });
        }

        res.status(200).json({
            quiz: {
                _id: proctor.quiz._id,
                date: proctor.quiz.date,
                category: proctor.quiz.category,
                numQues: proctor.quiz.questions.length()
            }
        })
    } catch (error) {
        logger.debug('Internal error encountered while processing Begin Quiz endpoint:' + error.message)
        res.status(500)({ error: error.message })
    }

})

module.exports = router;
