const mongoose = require("mongoose");
const User = require("../User");
const userData = require("./userData");
require("dotenv").config();

describe("Verify User Creation", () => {
  const validUserData = userData.validUserData1;
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_DB);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should create and delete a user", async () => {
    try {
      const newUser = new User(validUserData);
      await newUser.save();

      const foundUser = await User.findById(newUser._id);
      expect(foundUser).not.toBeNull();

      await User.deleteOne({ _id: newUser._id });

      const deletedUser = await User.findById(newUser._id);
      expect(deletedUser).toBeNull();
    } catch (error) {
      console.error("Test failed: ", error);
      throw error;
    }
  });
});
