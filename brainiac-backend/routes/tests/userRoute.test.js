const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../../server"); // Your Express app entry point
const userData = require("../../models/tests/userData");
const User = require("../../models/User");
require("dotenv").config();

let server, request;
let userId;

let token;

describe("Verify User Routes", () => {
  const validUserData = userData.validUserData1;

  beforeAll(async () => {
    // Connect to the DB
    await mongoose.connect(process.env.MONGO_DB);
    server = app.listen(); // Start the server for testing
    request = supertest(server); // Use supertest to send requests
  });

  afterAll(async () => {
    await mongoose.connection.close();
    server.close(); // Close the server after tests
  });

  it("should create a new user", async () => {
    const response = await request
      .post("/api/user") // Route for creating a user
      .send({
        username: validUserData.username,
        password: validUserData.password,
        name: validUserData.name,
        userType: validUserData.userType,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty("_id"); // Check that user is created
    expect(response.body.username).toBe(validUserData.username);
    userId = response.body._id;
  });

  it("should authenticate an existing user", async () => {
    const response = await request
      .post("/api/user/login") // Route for logging in
      .send({
        username: validUserData.username,
        password: validUserData.password,
      });

    expect(response.statusCode).toBe(200);
  });

  it("should logout an existing user", async () => {
    // Log in to establish a session
    const loginResponse = await request.post("/api/user/login").send({
      username: validUserData.username,
      password: validUserData.password,
    });

    expect(loginResponse.statusCode).toBe(200);

    // Now call the logout route, including the session cookie
    const response = await request
      .post("/api/user/logout")
      .set("Cookie", loginResponse.headers["set-cookie"]); // Set the cookie from the login response

    expect(response.statusCode).toBe(200);
  }, 10000);

  it("should delete the created user", async () => {
    const loginResponse = await request
      .post("/api/user/login") // Log in to establish a session
      .send({
        username: validUserData.username,
        password: validUserData.password,
      });

    expect(loginResponse.statusCode).toBe(200);

    const deleteResponse = await request
      .delete(`/api/user/${userId}`)
      .set("Cookie", loginResponse.headers["set-cookie"]);

    expect(deleteResponse.statusCode).toBe(200);
  });

  // it("should get all users", async () => {
  //   const response = await request.get("/users"); // Route to get all users
  //   expect(response.statusCode).toBe(200);
  //   expect(Array.isArray(response.body)).toBe(true); // Check that users are returned as an array
  // });

  // Add more tests for other routes (e.g., logout, add friend, remove friend, etc.)
});
