require('dotenv').config();
const Quiz = require('../models/Quiz');
const Score = require('../models/Score');
const ProctorState = require('../models/ProctorState');
const User = require('../models/User')
const winston = require('winston');

// Setup logging
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    defaultMeta: { service: 'proctor-service' },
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

const beginQuiz = async (user, quiz) => {
    // See if a proctor state exists for this user today
    var proctor = await ProctorState.find({ user: user, quiz: quiz })
    // If proctor state doesn't exist, create a new one
    if (!proctor) {
        proctor = new ProctorState({
            user: user._id,
            quiz: quiz._id,
            currentQuestion: -1,
            currentScore: 0
        })
        await proctor.save()
    }
    proctor = await proctor.populate('quiz').exec();
    return proctor
}

module.exports = {
    beginQuiz
}