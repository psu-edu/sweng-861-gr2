const content = require("../content");
const opentdb = require("open-trivia-db");
const quizData = require("../../models/tests/quizData");
const Quiz = require("../../models/Quiz");
const mongoose = require("mongoose");
require("dotenv").config();

describe("Validate content functions", () => {
  beforeAll(async () => {
    // Start MongoDB Connection
    await mongoose.connect(process.env.MONGO_DB);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  const session = it("returns valid session token", async () => {
    const session = await content.getOpenTDBApiSession();
    expect(session.length).toBe(64);
    return session;
  }, 10000);

  it("Should generates two new questions", async () => {
    const questions = await content.generateQuestions(
      opentdb.Category.random(),
      2,
      opentdb.QuestionDifficulties.Easy,
      session
    );
    expect(questions[0]).toHaveProperty(
      "type",
      "difficulty",
      "category",
      "question",
      "answers",
      "solution"
    );
    expect(questions[1]).toHaveProperty(
      "type",
      "difficulty",
      "category",
      "question",
      "answers",
      "solution"
    );
  }, 15000);

  it("Should return a single top headline", async () => {
    const headlines = await content.getNewsHeadlines();
    expect(headlines.length).toBeGreaterThan(0);
    if (headlines.length > 0 && typeof headlines[0] === "object") {
      expect(headlines).toHaveProperty("title");
    }
  }, 15000);

  it("Should generate a quiz using Gemini AI using a single top headline", async () => {
    const headlines = await content.getNewsHeadlines();
    expect(headlines.length).toBeGreaterThan(0);
    if (headlines.length > 0 && typeof headlines[0] === "object") {
      expect(headlines).toHaveProperty("title");
    }

    const AIQuiz = await content.generateQuizFromHeadlines(headlines);

    expect(AIQuiz).toHaveProperty("type");
  });

  it("Should generate a quiz with 7 questions and delete it", async () => {
    const quiz = await content.generateQuiz(
      "2024/08/06",
      opentdb.Category.random(),
      7
    );
    expect(quiz.questions[0].difficulty).toBe("easy");
    expect(quiz.questions[1].difficulty).toBe("easy");
    expect(quiz.questions[2].difficulty).toBe("medium");
    expect(quiz.questions[3].difficulty).toBe("medium");
    expect(quiz.questions[4].difficulty).toBe("hard");
    expect(quiz.questions[5].difficulty).toBe("hard");
    expect(quiz.questions[6].difficulty).toBe("hard");
    await content.deleteQuiz(quiz._id);
  }, 40000);

  it("Should create a custom quiz and delete it", async () => {
    const quiz = await content.createQuiz(quizData.validQuizContents);
    await content.deleteQuiz(quiz._id);
  });

  it("Should create a quiz, add an AI question, and delete it", async () => {
    const quiz = await content.createQuiz(quizData.validQuizContents);
    const newQuiz = await content.addAiGeneratedQuestionToQuiz(quiz._id);
    expect(quiz.questions[0]).toHaveProperty("type");
    await content.deleteQuiz(quiz._id);
    console.log(newQuiz);
  });

  it("Should generate quizzes for the next 3 days", async () => {
    const quizzes = await content.generateUpcomingQuizzes(3);
    const quizzes2 = await content.generateUpcomingQuizzes(3);
    expect(quizzes2[1].questions[1].question).toBe(quizzes[1].questions[1].question);
  }, 100000)
});
