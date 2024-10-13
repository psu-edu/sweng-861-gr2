require("dotenv").config();
const Quiz = require("../models/Quiz");
const ProctorState = require("../models/ProctorState");
const Score = require("../models/Score");
const opentdb = require("open-trivia-db");
const axios = require("axios");
const NewsAPI = require("newsapi");
const winston = require("winston");
const moment = require("moment");
const newsapi = new NewsAPI(process.env.NEWS_API_KEY);
const { GoogleGenerativeAI } = require("@google/generative-ai");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Setup logging
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "content-service" },
  transports: [
    //
    // - Write all logs with importance level of `error` or higher to `error.log`
    //   (i.e., error, fatal, but not other levels)
    //
    new winston.transports.File({ filename: "error.log", level: "error" }),
    //
    // - Write all logs with importance level of `info` or higher to `combined.log`
    //   (i.e., fatal, error, warn, and info, but not trace)
    //
    new winston.transports.File({ filename: "combined.log" }),
  ],
});

//
// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
//
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

// function to generate a new open trivia db api session
const getOpenTDBApiSession = async () => {
  return await axios("https://opentdb.com/api_token.php?command=request")
    .then(async (response) => {
      const session = response.data.token;
      logger.info("Got a new session token: " + session);
      return session;
    })
    .catch((error) => {
      throw new Error("Could not generate Session Token for opentdb api.");
    });
};

// function to generate a number of questions of a specific category and difficulty using open trivia db
// call this multiple times with the same session to avoid repeating questions.
const generateQuestions = async (category, numQues, difficulty, session) => {
  await sleep(5100); // to avoid triggering opentdb api's rate limit of 1 request every 5 seconds
  const opentdbQuestions = await opentdb.getQuestions({
    amount: numQues,
    category: category,
    type: 'multiple',
    difficulty: difficulty,
    session: session,
  });

  var questions = [];

  for (let i = 0; i < opentdbQuestions.length; i++) {
    questions.push({
      type: opentdbQuestions[i].type,
      difficulty: opentdbQuestions[i].difficulty,
      category: opentdbQuestions[i].category.name,
      question: opentdbQuestions[i].value,
      answers: opentdbQuestions[i].allAnswers,
      solution: opentdbQuestions[i].correctAnswer,
    });
  }

  return questions;
};

// Generate a new quiz by retrieving random questions of increasing difficulty from open trivia db
const generateQuiz = async (date, category, numQues) => {
  const session = await getOpenTDBApiSession();

  const numQuesPerDif = Math.floor(numQues / 3);
  const remainder = numQues % 3;

  logger.info(
    "Generating quiz based on inputs: " +
      date +
      ", " +
      category +
      ", " +
      numQues +
      ", " +
      session
  );
  const questions = await generateQuestions(
    category,
    numQuesPerDif,
    opentdb.QuestionDifficulties.Easy,
    session
  );
  const medQuestions = await generateQuestions(
    category,
    numQuesPerDif,
    opentdb.QuestionDifficulties.Medium,
    session
  );
  questions.push.apply(questions, medQuestions);
  const hardQuestions = await generateQuestions(
    category,
    numQuesPerDif + remainder,
    opentdb.QuestionDifficulties.Hard,
    session
  );
  questions.push.apply(questions, hardQuestions);

  quizContents = {
    date: date,
    category: category,
    questions: questions,
  };

  const quiz = new Quiz(quizContents);

  await quiz.save();
  try {
    await addAiGeneratedQuestionToQuiz(quiz._id);
  } catch {
    logger.warn("AI Question Generation failed, saved quiz without AI question.")
  }
  
  logger.info("Successfully generated quiz: " + quiz);
  return quiz;
};

// Create a custom quiz based on input
const createQuiz = async (quizContents) => {
  logger.info("Creating a new custom quiz with input: " + quizContents);
  quizContents.date = new Date(quizContents.date);
  const quiz = new Quiz(quizContents);
  await quiz.save();
  logger.info("Created custom quiz: " + quiz);
  return quiz;
};

// Update an existing quiz in the database
const updateQuiz = async (id, quizContents) => {
  logger.info("Updating quiz id " + id + "with new contents: " + quizContents);
  const quiz = await Quiz.findByIdAndUpdate(id, quizContents, {
    new: true,
    runValidators: true,
  });
  logger.info("Successfully updated quiz id: " + quiz._id);
  return quiz;
};

// Delete a quiz
const deleteQuiz = async (id) => {
  logger.info("Deleting quiz id: " + id);
  const quiz = await Quiz.findByIdAndDelete(id);
  logger.info("Successfully deleted quiz id: " + id);
  logger.info("Deleting all ProctorStates for quiz id: " + id);
  await ProctorState.deleteMany({ quiz: id });
  logger.info("Successfully deleted all ProctorStates for quiz id: " + id);
  logger.info("Deleting all Scores for quiz id: " + id);
  await Score.deleteMany({ quiz: id });
  logger.info("Successfully deleted all Scores for quiz id: " + id);
  return quiz;
};

const getNewsHeadlines = async () => {
  logger.info("Gathering top headlines in the USA");

  try {
    const response = await newsapi.v2.topHeadlines({
      country: "us",
    });

    if (response.status === "ok") {
      // Filter out any "[removed]" headlines first
      const validHeadlines = response.articles
        .map((article) => article.title)
        .filter((headline) => headline !== "[Removed]");

      logger.info("Fetched news headlines: " + validHeadlines);

      if (validHeadlines.length === 0) {
        throw new Error("No valid headlines available");
      }

      // Grab a random valid headline
      let randomHeadline =
        validHeadlines[Math.floor(Math.random() * validHeadlines.length)];
      logger.info("Selected random headline: " + randomHeadline);

      return randomHeadline; // Return the selected headline
    } else {
      throw new Error("Failed to fetch news headlines");
    }
  } catch (error) {
    logger.error("Error fetching news headlines: " + error.message);
    throw error;
  }
};

const generateQuizFromHeadlines = async (headlines) => {
  // Create a prompt for the Gemini API
  const apiKey = process.env.GOOGLE_API_KEY;
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `
      Based on the following news headlines, without using the word headline, generate one difficult, stand alone multiple choice question in JSON format that includes:
      - type ('multiple')
      - difficulty (choose from 'easy', 'medium', 'hard')
      - category (a relevant category based on the headline)
      - question (the quiz question)
      - answers (an array of possible answers)
      - solution (the correct answer)
      
      Headlines:
      ${headlines}
    `;
  logger.info("AI Prompt", prompt);
  const requiredFields = [
    "type",
    "difficulty",
    "category",
    "question",
    "answers",
    "solution",
  ];

  for (let attempt = 0; attempt < 5; attempt++) {
    // Set a maximum number of attempts
    try {
      const result = await model.generateContent(prompt);
      logger.info('Received Response from Google Gemini', result.response.text());

      if (result) {
        const quizQuestions = JSON.parse(
          result.response.text().replace(/```json|```/g, "")
        );

        // Validate that the generated quiz question contains the required fields
        const hasAllFields = requiredFields.every(
          (field) => field in quizQuestions
        );
        //manually set difficulty to ai
        quizQuestions.difficulty = "ai";

        if (hasAllFields) {
          logger.info("Generated Quiz Questions:", quizQuestions);
          return quizQuestions; // Return the valid quiz question
        } else {
          logger.warn(
            "Generated quiz question is missing required fields:",
            quizQuestions
          );
        }
      } else {
        throw new Error("No quiz questions generated.");
      }
    } catch (error) {
      logger.error("Error generating quiz:", error.message);
    }
  }
  throw new Error(
    "Failed to generate a valid quiz question after multiple attempts."
  );
};

// Add an AI-generated question to an existing quiz
const addAiGeneratedQuestionToQuiz = async (quizId) => {
  logger.info("Fetching news headlines to generate AI question.");

  try {
    const headlines = await getNewsHeadlines(); // Fetch the headlines
    const aiQuestion = await generateQuizFromHeadlines(headlines); // Generate a question

    logger.info("Adding AI-generated question to quiz id: " + quizId);

    // Find the quiz by ID and add the new question
    const updatedQuiz = await Quiz.findByIdAndUpdate(
      quizId,
      { $push: { questions: aiQuestion } }, // Push the new question into the questions array
      { new: true, runValidators: true } // Return the updated quiz
    );
    logger.info(
      "Successfully added AI-generated question to quiz: " + updatedQuiz._id
    );
    return updatedQuiz;
  } catch (error) {
    logger.error(
      "Error adding AI-generated question to quiz: " + error.message
    );
    throw error;
  }
};

// internal function to find a quiz with a date of today
const getQuiz = async (quizDate) => {
  const startDate = moment(quizDate).startOf('day').toDate();
  const endDate = moment(quizDate).endOf('day').toDate();
  const quiz = await Quiz.findOne({ date: {
      $gte: startDate,
      $lte: endDate
  } })
  return quiz
}

// Generate Quizzes for the next n days
const generateUpcomingQuizzes = async (numDays) => {
  var startDate = moment(new Date()).startOf('day').toDate();
  var endDate = new Date().setDate(startDate.getDate() + numDays);
  var quizzes = [];
  for (var d = startDate; d < endDate; d.setDate(d.getDate() + 1)) {
    var quiz = await getQuiz(d);
    if (!quiz) {
      logger.info("Generating a new quiz for date: " + d)
      quiz = await generateQuiz(d, opentdb.Category.random(), 6);
    }
    quizzes.push(quiz)
  }
  return quizzes
}

module.exports = {
  getOpenTDBApiSession,
  generateQuestions,
  generateQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  getNewsHeadlines,
  generateQuizFromHeadlines,
  addAiGeneratedQuestionToQuiz,
  generateUpcomingQuizzes
};
