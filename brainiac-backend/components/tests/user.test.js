const content = require("../content");
const userComp = require("../user");
const userData = require("../../models/tests/userData")
const opentdb = require("open-trivia-db");
const quizData = require("../../models/tests/quizData");
const Quiz = require("../../models/Quiz");
const Score = require("../../models/Score");
const mongoose = require('mongoose');
const User = require("../../models/User");
require('dotenv').config();

describe("Validate content functions", () => {
  
  beforeAll(async () => {
    // Start MongoDB Connection
    await mongoose.connect(process.env.MONGO_DB);
  });

  afterAll(async () => {
      await mongoose.connection.close();
  });

  it('Should generate a friend list', async () => {
    const quiz = await content.createQuiz( quizData.validQuizContents );
    const user1 = new User(userData.validUserData1);
    await user1.save();
    const user2 = new User(userData.validUserData2);
    await user2.save();
    user1.friendsList[0] = user2._id;
    await user1.save();
    user2.friendsList[0] = user1._id;
    await user2.save();

    const friendList1 = await userComp.getFriendList(user1);
    expect(friendList1[0].user).toBe(userData.validUserData2.username);

    const friendList2 = await userComp.getFriendList(user2);
    expect(friendList2[0].user).toBe(userData.validUserData1.username);

    await user1.deleteOne();
    await user2.deleteOne();
    await content.deleteQuiz(quiz._id);

  });

  it('Should generate a valid leaderboard', async () => {
    // create test quiz
    const quiz = await content.createQuiz( quizData.validQuizContents );

    // create test users
    const user1 = new User(userData.validUserData1);
    await user1.save();
    const user2 = new User(userData.validUserData2);
    await user2.save();
    user1.friendsList[0] = user2._id;
    await user1.save();
    user2.friendsList[0] = user1._id;
    await user2.save();

    // create test scores to populate a leaderboard
    const score1 = new Score({
        user: user1._id,
        quiz: quiz._id,
        score: 420000
    })
    await score1.save();
    const score2 = new Score({
        user: user2._id,
        quiz: quiz._id,
        score: 69000
    })
    await score2.save();

    var leaderboard1 = await userComp.generateLeaderboard(user1, quiz);
    console.log(leaderboard1)
    expect(leaderboard1[0].user).toBe(userData.validUserData1.username);
    expect(leaderboard1[0].score).toBe(420000);
    expect(leaderboard1[0].rank).toBe(1);
    expect(leaderboard1[1].user).toBe(userData.validUserData2.username);
    expect(leaderboard1[1].score).toBe(69000);
    expect(leaderboard1[1].rank).toBe(2);

    var leaderboard2 = await userComp.generateLeaderboard(user2, quiz);
    expect(leaderboard2[0].user).toBe(userData.validUserData1.username);

    // check leaderboard with equal scores
    score2.score = 420000;
    await score2.save();

    leaderboard1 = await userComp.generateLeaderboard(user1, quiz);
    console.log(leaderboard1)
    expect(leaderboard1[0].score).toBe(420000);
    expect(leaderboard1[0].rank).toBe(1);
    expect(leaderboard1[1].score).toBe(420000);
    expect(leaderboard1[1].rank).toBe(1);

    // check leaderboard without a score for one user
    score2.score = 69000;
    await score2.save();
    const user3 = new User(userData.validUserData3);
    await user3.save();
    user1.friendsList[1] = user3._id;
    await user1.save();

    leaderboard1 = await userComp.generateLeaderboard(user1, quiz);
    console.log(leaderboard1);
    expect(leaderboard1[0].user).toBe(userData.validUserData1.username);
    expect(leaderboard1[0].score).toBe(420000);
    expect(leaderboard1[0].rank).toBe(1);
    expect(leaderboard1[1].user).toBe(userData.validUserData2.username);
    expect(leaderboard1[1].score).toBe(69000);
    expect(leaderboard1[1].rank).toBe(2);
    expect(leaderboard1[2].user).toBe(userData.validUserData3.username);
    expect(leaderboard1[2].score).toBe(-1);
    expect(leaderboard1[2].rank).toBe(3);

    await user1.deleteOne();
    await user2.deleteOne();
    await user3.deleteOne();
    await content.deleteQuiz(quiz._id);
  });

})