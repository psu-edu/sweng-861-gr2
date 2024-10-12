require('dotenv').config();
const Quiz = require('../models/Quiz');
const ProctorState = require('../models/ProctorState');
const Score = require('../models/Score');
const opentdb = require('open-trivia-db');
const axios = require('axios');
const winston = require('winston');

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Setup logging
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    defaultMeta: { service: 'content-service' },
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

// function to generate a new open trivia db api session
const getOpenTDBApiSession = async () => {
    return await axios('https://opentdb.com/api_token.php?command=request')
        .then( async (response) => {
            const session = response.data.token;
            logger.info("Got a new session token: " + session);
            return session;
        })
        .catch( (error) => {
            throw new Error("Could not generate Session Token for opentdb api.");
        });
}

// function to generate a number of questions of a specific category and difficulty using open trivia db
// call this multiple times with the same session to avoid repeating questions.
const generateQuestions = async (category, numQues, difficulty, session) => {
    await sleep(5100) // to avoid triggering opentdb api's rate limit of 1 request every 5 seconds
    const opentdbQuestions = await opentdb.getQuestions({
        amount: numQues,
        category: category,
        difficulty: difficulty,
        session: session
    })
    
    var questions = [];

    for (let i=0; i < opentdbQuestions.length; i++) {
        questions.push({
            type: opentdbQuestions[i].type,
            difficulty: opentdbQuestions[i].difficulty,
            category: opentdbQuestions[i].category.name,
            question: opentdbQuestions[i].value,
            answers: opentdbQuestions[i].allAnswers,
            solution: opentdbQuestions[i].correctAnswer
        })
    }
    
    return questions
}

// Generate a new quiz by retrieving random questions of increasing difficulty from open trivia db
const generateQuiz = async (date, category, numQues) => {
    
    const session = await getOpenTDBApiSession();

    const numQuesPerDif = Math.floor(numQues/3);
    const remainder = numQues % 3;

    logger.info('Generating quiz based on inputs: ' + date + ', ' + category + ', ' + numQues + ', ' + session)
    const questions = await generateQuestions(category, numQuesPerDif, opentdb.QuestionDifficulties.Easy, session);
    const medQuestions = await generateQuestions(category, numQuesPerDif, opentdb.QuestionDifficulties.Medium, session)
    questions.push.apply(questions, medQuestions);
    const hardQuestions = await generateQuestions(category, numQuesPerDif + remainder, opentdb.QuestionDifficulties.Hard, session)
    questions.push.apply(questions, hardQuestions);

    quizContents = {
        date: date,
        category: category,
        questions: questions
    };
    
    const quiz = new Quiz(quizContents);
    await quiz.save();
    logger.info('Successfully generated quiz: ' + quiz);
    return quiz
}

// Create a custom quiz based on input
const createQuiz = async (quizContents) => {
    logger.info('Creating a new custom quiz with input: ' + quizContents);
    quizContents.date = new Date(quizContents.date)
    const quiz = new Quiz(quizContents);
    await quiz.save();
    logger.info('Created custom quiz: ' + quiz);
    return quiz
}

// Update an existing quiz in the database
const updateQuiz = async (id, quizContents) => {
    logger.info('Updating quiz id ' + id + 'with new contents: ' + quizContents);
    const quiz = await Quiz.findByIdAndUpdate(id, quizContents, {new: true, runValidators: true});
    logger.info('Successfully updated quiz id: ' + quiz._id);
    return quiz
}

// Delete a quiz
const deleteQuiz = async (id) => {
    logger.info('Deleting quiz id: ' + id);
    const quiz = await Quiz.findByIdAndDelete(id);
    logger.info('Successfully deleted quiz id: ' + id);
    logger.info('Deleting all ProctorStates for quiz id: ' + id);
    await ProctorState.deleteMany({ quiz: id });
    logger.info('Successfully deleted all ProctorStates for quiz id: ' + id);
    logger.info('Deleting all Scores for quiz id: ' + id);
    await Score.deleteMany({ quiz: id });
    logger.info('Successfully deleted all Scores for quiz id: ' + id);
    return quiz
}

module.exports = {
    getOpenTDBApiSession: getOpenTDBApiSession,
    generateQuestions: generateQuestions,
    generateQuiz: generateQuiz,
    createQuiz: createQuiz,
    updateQuiz: updateQuiz,
    deleteQuiz: deleteQuiz
}