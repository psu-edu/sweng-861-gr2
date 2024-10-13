require('dotenv').config();
const Quiz = require('../models/Quiz');
const Score = require('../models/Score');
const ProctorState = require('../models/ProctorState');
const User = require('../models/User')
const winston = require('winston');
const moment = require('moment');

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

const getTodaysQuiz = async () => {
    const startDate = moment(new Date()).startOf('day').toDate();
    const endDate = moment(new Date()).endOf('day').toDate();
    const quiz = await Quiz.findOne({ date: {
        $gte: startDate,
        $lte: endDate
    } })
    return quiz
}

const beginQuiz = async (user_id, quiz_id) => {
    // See if a proctor state exists for this user today
    var proctor = await ProctorState.findOne({ user: user_id, quiz: quiz_id });
    // If proctor state doesn't exist, create a new one
    if (!proctor) {
        proctor = new ProctorState({
            user: user_id,
            quiz: quiz_id,
            currentQuestion: 0,
            currentScore: 0,
            state: 'In Progress'
        })
        await proctor.save()
    }
    await proctor.populate('quiz');
    return proctor
}

const getQuestion = async (proctor) => {
    // Check if all questions are completed

    // Get Question Data from quiz
    await proctor.populate('quiz');
    const question = proctor.quiz.questions[proctor.currentQuestion]
    if (!question) {
        logger.error('Could not find current question');
        throw new Error('Could not find current question')
    }

    // Set Question start time if it isn't already set
    if (!proctor.questionStartTime) {
        proctor.questionStartTime = new Date();
        await proctor.save()
    }

    // return updated proctor and question data without solution
    return {
        proctor,
        question: {
            _id: question._id,
            questionNum: proctor.currentQuestion + 1,
            type: question.type,
            difficulty: question.difficulty,
            category: question.category,
            question: question.question,
            answers: question.answers
        }
    }
}

const answerQuestion = async (proctor, question_id, answerSubmitted) => {
    // Record answer submission time
    const answerSubmitTime = new Date();
    
    // Get Question Data from quiz
    await proctor.populate('quiz');
    const question = proctor.quiz.questions[proctor.currentQuestion]
    if (!question) {
        logger.error('Could not find current question');
        throw new Error('Could not find current question');
    }
    // Check if question answered matches current question
    if (!(question._id.equals(question_id))) {
        logger.warn('User tried to answer a question that is not the current question');
        throw new Error('User tried to answer a question that is not the current question');
    }

    // Get Question start time
    const questionStartTime = proctor.questionStartTime;
    if (!questionStartTime) {
        logger.warn('User tried to submit answer before requesting question');
        throw new Error('User tried to submit answer before requesting question');
    }

    // Check if answer is correct
    var correct = false;
    var questionScore = 0;
    if (question.solution == answerSubmitted) {
        correct = true;
        // calculate score for this question
        const timeElapsedMs = answerSubmitTime - questionStartTime;
        var multiplier = 1
        if (question.difficulty == 'medium') multiplier = 2;
        if (question.difficulty == 'hard') multiplier = 3;
        if (question.difficulty == 'ai') multiplier = 4;
        questionScore = multiplier * ( 60000 - timeElapsedMs )
        if (questionScore < 0) questionScore = 0
    }


    // Update currentScore and current question number
    // Unset questionStartTime
    proctor.currentQuestion = proctor.currentQuestion + 1;
    proctor.currentScore = proctor.currentScore + questionScore;
    proctor.questionStartTime = undefined;
    // update proctor.state
    if (proctor.currentQuestion >= proctor.quiz.questions.length) {
        proctor.state = 'Complete'
    }
    await proctor.save();

    // get questions remaining
    const questionsRemaining = proctor.quiz.questions.length - proctor.currentQuestion;

    // If there are 0 questions remaining, save a final score in the database
    if (questionsRemaining == 0) {
        await proctor.populate('user');
        const score = new Score({
            user: proctor.user._id,
            quiz: proctor.quiz._id,
            score: proctor.currentScore
        });
        await score.save();
    }

    return { 
        proctor,
        answer: {
            correct: correct,
            questionsRemaining: questionsRemaining,
            currentScore: proctor.currentScore
        }
    }
}

module.exports = {
    getTodaysQuiz,
    beginQuiz,
    getQuestion,
    answerQuestion
}