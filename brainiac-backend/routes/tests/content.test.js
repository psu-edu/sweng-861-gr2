const content = require("../content");
const express = require("express");
const supertest = require("supertest");
const Quiz = require("../../models/Quiz");
const quizData = require("../../models/tests/quizData");
const opentdb = require("open-trivia-db");
const User = require("../../models/User");

describe("Verify content API", () => {
  beforeEach(() => {
    // Create server app
    app = express();

    // Enable json parsing
    app.use(express.json());

    // mock session middleware including mock user data
    const fakeSessionMidleware = (req, res, next) => {
      req.user = {
        username: "TestAdmin",
        userType: "admin",
      };
      req.isAuthenticated = () => {
        return true;
      };
      next();
    };
    app.use(fakeSessionMidleware);

    // Mount content routes
    app.use("/content/", content);

    // start test app
    api = supertest(app);
  });

  it("Should create and delete a quiz", async () => {
    const response = await api
      .post("/content/quiz")
      .send(quizData.validQuizContents);
    expect(response.status).toBe(200);
    const response2 = await api.delete(
      "/content/quiz/" + response.body.quiz._id
    );
    expect(response2.status).toBe(204);
  });

  it("Should fetch a headline and create an AI generated quiz", async () => {
    const aiQuiz = await api.post("/content/quiz/generateAIQuestion").send({
      category: "music",
      country: "us",
    });

    expect(aiQuiz).toHaveProperty("type");
  }, 10000);
  ss;

  it("Should create an auto-generated quiz and delete it", async () => {
    const category = opentdb.Category.random();
    console.log("Generated category:", category); // Log the generated category

    // Validate the category before sending it
    if (!category) {
      throw new Error("Invalid category generated");
    }

    const response = await api.post("/content/quiz/generate").send({
      date: "2024/06/09",
      category: category,
      numQues: 9,
    });

    expect(response.status).toBe(200);
    const response2 = await api.delete(
      "/content/quiz/" + response.body.quiz._id
    );
    expect(response2.status).toBe(204);
  }, 20000);

  it("Should return a list of all quizzes", async () => {
    const response = await api.get("/content/quiz");
    expect(response.body).toHaveProperty("quizzes");
    expect(response.body.quizzes[0]).toHaveProperty(
      "date",
      "category",
      "questions"
    );
  });
});
