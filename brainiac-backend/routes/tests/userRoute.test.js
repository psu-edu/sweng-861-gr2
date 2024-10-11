const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../../server");
const userData = require("../../models/tests/userData");
const User = require("../../models/User");
require("dotenv").config();

let server, request;
let userId;
let friendId;
let patchId;

describe("Verify User Routes", () => {
  const validUserData = userData.validUserData1;
  const validFriendData = userData.validUserData2;
  const validPatchData = userData.validUserData3;
  beforeAll(async () => {
    // Connect to the DB
    await mongoose.connect(process.env.MONGO_DB);
    server = app.listen();
    request = supertest(server);
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await server.close();
  });

  it("should create a new user", async () => {
    const response = await request.post("/api/user").send({
      userName: validUserData.username,
      password: validUserData.password,
      name: validUserData.name,
      userType: validUserData.userType,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty("_id");
    expect(response.body).toMatchObject({
      username: validUserData.username,
      name: validUserData.name,
      userType: expect.any(String),
    });
    userId = response.body._id;
  });

  it("should create a second user, and make both users friends", async () => {
    const loginResponse = await request
      .post("/api/user/login") // Log in to establish a session
      .send({
        username: validUserData.username,
        password: validUserData.password,
      });

    expect(loginResponse.statusCode).toBe(200);

    const createUser = await request.post("/api/user").send({
      userName: validFriendData.username,
      password: validFriendData.password,
      name: validFriendData.name,
      userType: validFriendData.userType,
    });

    expect(createUser.statusCode).toBe(200);
    friendId = createUser.body._id;
    const addFriend = await request
      .post("/api/user/add-friend")
      .send({
        user: validUserData.username,
        friend: validFriendData.username,
      })
      .set("Cookie", loginResponse.headers["set-cookie"]);
    expect(addFriend.statusCode).toBe(200);
  });

  it("should authenticate an existing user", async () => {
    const response = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(response.statusCode).toBe(200);
  });

  it("should logout an existing user", async () => {
    const loginResponse = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(loginResponse.statusCode).toBe(200);

    const response = await request
      .post("/api/user/logout")
      .set("Cookie", loginResponse.headers["set-cookie"]);

    expect(response.statusCode).toBe(200);
  }, 10000);

  it("should remove a friend", async () => {
    const loginResponse = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(loginResponse.statusCode).toBe(200);

    const removeFriend = await request
      .post(`/api/user/remove-friend`)
      .send({
        user: validUserData.username,
        friend: validFriendData.username,
      })
      .set("Cookie", loginResponse.headers["set-cookie"]);

    expect(removeFriend.statusCode).toBe(200);
  });

  it("should update a user", async () => {
    const loginResponse1 = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(loginResponse1.statusCode).toBe(200);
    const createPatchableUser = await request.post("/api/user").send({
      userName: validPatchData.username,
      password: validPatchData.password,
      name: validPatchData.name,
      userType: validPatchData.userType,
    });

    expect(createPatchableUser.statusCode).toBe(200);
    patchId = createPatchableUser.body._id;

    const patchResponse = await request
      .patch(`/api/user/${patchId}`)
      .send({
        username: "test1",
        password: "Testing1!",
        name: "test",
        userType: "admin",
      })
      .set("Cookie", loginResponse1.headers["set-cookie"]);

    expect(patchResponse.statusCode).toBe(200);
    expect(patchResponse.body).toMatchObject({
      username: "test1",
      name: "test",
      userType: "admin",
    });
  });

  it("should delete the created users", async () => {
    const loginResponse1 = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(loginResponse1.statusCode).toBe(200);

    // Delete the third user (patch example)
    const deleteResponse3 = await request
      .delete(`/api/user/${patchId}`)
      .set("Cookie", loginResponse1.headers["set-cookie"]);

    expect(deleteResponse3.statusCode).toBe(200);

    // Delete the second user (friend)
    const deleteResponse2 = await request
      .delete(`/api/user/${friendId}`)
      .set("Cookie", loginResponse1.headers["set-cookie"]);

    expect(deleteResponse2.statusCode).toBe(200);

    // Delete the first user
    const deleteResponse1 = await request
      .delete(`/api/user/${userId}`)
      .set("Cookie", loginResponse1.headers["set-cookie"]);

    expect(deleteResponse1.statusCode).toBe(200);
  });
});
