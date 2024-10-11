const express = require("express");
const contentComp = require("../components/content");
const userComp = require("../components/user");
const Quiz = require("../models/Quiz");
const User = require("../models/User");
const winston = require("winston");

// Setup logging
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "content-api" },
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

var router = express.Router();

// get all quizzes
router.get("/quiz", userComp.isAuthenticated, async (req, res, next) => {
  try {
    logger.info("API Endpoint hit: Get All Quizzes");
    if (req.user.userType !== "admin")
      return res.status(401).json({ error: "Unauthorized" });
    const quizzes = await Quiz.find();
    res.status(200).json({ quizzes: quizzes });
  } catch (error) {
    logger.debug(
      "Internal error while processing get all quizzes endpoint: " +
        error.message
    );
    res.status(500).json({ error: error.message });
  }
});

// get specific quiz with id
router.get("/quiz/:id", userComp.isAuthenticated, async (req, res, next) => {
  try {
    logger.info("API Endpoint hit: Get Specific Quiz");
    if (req.user.userType !== "admin")
      return res.status(401).json({ error: "Unauthorized" });
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: "Quiz Not Found" });
    res.status(200).json({ quiz: quiz });
  } catch (error) {
    logger.debug(
      "Internal error while processing get quiz/:id endpoint: " + error.message
    );
    res.status(500).json({ error: error.message });
  }
});

router.post(
  "/quiz/generateAIQuestion",
  userComp.isAuthenticated,
  async (req, res, next) => {
    try {
      logger.info("API Endpoint hit: Generate Quiz from News Headlines");

      const { category, country } = req.body;

      if (!category) {
        return res.status(400).json({ error: "Category is required" });
      }

      // Step 1: Get the news headlines based on category and country
      const headlines = await contentComp.getNewsHeadlines(
        category,
        country || "us"
      );
      if (!headlines || headlines.length === 0) {
        return res.status(404).json({ error: "No headlines found" });
      }

      // Step 2: Generate a quiz based on the headlines using Google Gemini
      const quiz = await contentComp.generateQuizFromHeadlines(headlines);

      if (!quiz) {
        return res.status(500).json({ error: "Failed to generate quiz" });
      }

      // Step 3: Respond with the generated quiz
      res.status(200).json({ quiz: quiz });
    } catch (error) {
      logger.error(
        "Internal error while processing generate quiz endpoint: " +
          error.message
      );
      res.status(500).json({ error: error.message });
    }
  }
);

// create a new quiz
router.post("/quiz", userComp.isAuthenticated, async (req, res, next) => {
  try {
    logger.info("API Endpoint hit: Create Custom Quiz");
    if (req.user.userType !== "admin")
      return res.status(401).json({ error: "Unauthorized" });
    const quiz = await contentComp.createQuiz(req.body);
    if (!quiz) return res.status(404).json({ error: "Could not create quiz" });
    res.status(200).json({ quiz: quiz });
  } catch (error) {
    logger.debug(
      "Internal error while processing create quiz endpoint: " + error.message
    );
    res.status(500).json({ error: error.message });
  }
});

//create a new auto-generated quiz
router.post(
  "/quiz/generate",
  userComp.isAuthenticated,
  async (req, res, next) => {
    try {
      logger.info("API Endpoint hit: Generate New Quiz");
      if (req.user.userType !== "admin")
        return res.status(401).json({ error: "Unauthorized" });
      const { date, category, numQues } = req.body;
      const quiz = await contentComp.generateQuiz(date, category, numQues);
      if (!quiz)
        return res.status(404).json({ error: "Could not generate quiz" });
      res.status(200).json({ quiz: quiz });
    } catch (error) {
      logger.debug(
        "Internal error while processing generate quiz endpoint: " +
          error.message
      );
      res.status(500).json({ error: error.message });
    }
  }
);

// update a specific quiz by id
router.put("/quiz/:id", userComp.isAuthenticated, async (req, res, next) => {
  try {
    logger.info("API Endpoint hit: Update Quiz");
    if (req.user.userType !== "admin")
      return res.status(401).json({ error: "Unauthorized" });
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: "Quiz Not Found" });
    const updatedQuiz = await contentComp.updateQuiz(req.params.id, req.body);
    if (!updatedQuiz)
      return res.status(404).json({ error: "Failed to update quiz" });
    res.status(200).json({ quiz: updatedQuiz });
  } catch (error) {
    logger.debug(
      "Internal error while processing update quiz endpoint: " + error.message
    );
    res.status(500).json({ error: error.message });
  }
});

// delete a specific quiz by id
router.delete("/quiz/:id", userComp.isAuthenticated, async (req, res, next) => {
  try {
    logger.info("API Endpoint hit: Delete Quiz");
    if (req.user.userType !== "admin")
      return res.status(401).json({ error: "Unauthorized" });
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: "Quiz Not Found" });
    const deletedQuiz = await contentComp.deleteQuiz(req.params.id);
    res.status(204).send();
  } catch (error) {
    logger.debug(
      "Internal error while processing delete quiz endpoint: " + error.message
    );
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
