const User = require("../models/User");
const Score = require('../models/Score');
const ProctorState = require('../models/ProctorState')
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");
const passport = require("../passportConfig");
const winston = require("winston");
const proctorComp = require("./proctor");

const saltRounds = 10;

const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "user-service" },
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),

    new winston.transports.File({ filename: "combined.log" }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

//get all Users
const getAllUsers = async (req, res) => {
  const allUsers = await User.find({})
    .sort({ createdAt: -1 })
    .select(["_id", "username"]);
  res.status(200).json(allUsers);
};

// get single User
const getUser = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "User does not exist" });
  }
  const singleUser = await User.findById(id).select(["_id", "username"]);

  if (!singleUser) {
    return res.status(404).json({ error: "User does not exist" });
  }

  res.status(200).json(singleUser);
};

//create new User
const createUser = async (req, res) => {
  try {
    const { username, password, name, userType } = req.body;

    const sanitizedUsername = validator.escape(username).trim();
    const sanitizedName = validator.escape(name).trim();
    const sanitizedUserType = validator.escape(userType).trim();

    try {
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      const newUser = await User.create({
        username: sanitizedUsername,
        password: hashedPassword,
        name: sanitizedName,
        userType: sanitizedUserType,
      });
      res.status(200).json(newUser);
    } catch (error) {
      logger.warn(error)
      res.status(400).json({ error: error.message });
    }
  } catch (error) {
    logger.error(error)
    res.status(500).json({ error: error.message });
  }
};

// login user
const authenticateLogin = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      logger.error("Authentication error:", err);
      return res.status(500).json({ error: "Server error" });
    }
    if (!user) {
      logger.warn("Login failed for user:", req.body.username);
      return res
        .status(401)
        .json({ error: info.message || "Invalid credentials" });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        logger.error("Login failed:", loginErr);
        return res.status(500).json({ error: "Login failed" });
      }
      logger.info("User logged in:", user.username);
      return res.status(200).json({
        name: user.name,
        username: user.username,
        _id: user._id,
        message: "Logged in " + user.username,
      });
    });
  })(req, res, next);
};

// check if user is logged in
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next(); // User is authenticated, proceed to the next middleware/route handler
  }
  logger.warn(
    "Authentication failed for user:",
    req.user ? req.user.username : "Unknown"
  );
  return res.status(401).json({ message: "User not authenticated" });
};

// add friend
const addFriend = async (req, res) => {
  const { user, friend } = req.body;
  const activeUser = req.user;

  try {
    logger.info("Received request to add friend:", { user, friend });

    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    // Check if both users exist
    if (!userA || !userB) {
      logger.warn("One or both users do not exist:", { userA, userB });
      return res
        .status(404)
        .json({ message: "One or both users do not exist" });
    }

    // Check if the active user has permission
    if (
      activeUser.userType !== "admin" &&
      activeUser.username !== userA.username
    ) {
      logger.warn("Permission denied for user:", activeUser.username);
      return res.status(403).json({
        error: "You do not have the right privileges to add a friend",
      });
    }

    // Check if the user is trying to add themselves
    if (user === friend) {
      logger.warn("User tried to add themselves as a friend:", user);
      return res
        .status(400)
        .json({ message: "Cannot add yourself to the friends list" });
    }

    // Check if the friend is already added
    if (userA.friendsList.includes(userB._id)) {
      logger.warn("Friend is already added:", {
        userA: userA.username,
        userB: userB.username,
      });
      return res.status(400).json({ message: "Friend is already added" });
    }

    // Update both users' friends lists
    const updatedUserA = await User.findByIdAndUpdate(
      userA._id,
      { $push: { friendsList: userB._id } },
      { new: true }
    );

    const updatedUserB = await User.findByIdAndUpdate(
      userB._id,
      { $push: { friendsList: userA._id } },
      { new: true }
    );

    if (updatedUserA && updatedUserB) {
      logger.info("Friend added successfully for both users!", {
        userA: updatedUserA.username,
        userB: updatedUserB.username,
      });
      return res.status(200).json({
        message: "Friend added successfully for both users!",
        userA_friendsList: updatedUserA.friendsList,
        userB_friendsList: updatedUserB.friendsList,
      });
    } else {
      logger.warn("User not found during friend addition");
      return res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    logger.error("Error adding friend:", error);
    return res
      .status(500)
      .json({ message: "Error adding friend", error: error.message });
  }
};

// remove friend
const removeFriend = async (req, res) => {
  const { user, friend } = req.body;
  const activeUser = req.user;

  try {
    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    // Check if both users exist
    if (!userA || !userB) {
      logger.warn("One or both users do not exist:", { userA, userB });
      return res
        .status(404)
        .json({ message: "One or both users do not exist" });
    }

    // Check if the active user has permission
    if (
      activeUser.userType !== "admin" &&
      activeUser.username !== userA.username
    ) {
      logger.warn("Permission denied for user:", activeUser.username);
      return res.status(403).json({
        error: "You do not have the right privileges to delete a friend",
      });
    }
    // Check if the user is trying to delete themselves
    if (user === friend) {
      logger.warn(
        "User tried to delete themselves from the friends list:",
        user
      );
      return res
        .status(400)
        .json({ message: "Cannot delete yourself from the friends list" });
    }

    // Check if the friend is already added
    if (!userA.friendsList.includes(userB._id)) {
      logger.warn("Friend is already deleted:", {
        userA: userA.username,
        userB: userB.username,
      });
      return res.status(400).json({ message: "Friend is already deleted" });
    }

    const updatedUserA = await User.findByIdAndUpdate(
      userA._id,
      { $pull: { friendsList: userB._id } },
      { new: true }
    );

    const updatedUserB = await User.findByIdAndUpdate(
      userB._id,
      { $pull: { friendsList: userA._id } },
      { new: true }
    );

    if (updatedUserA && updatedUserB) {
      logger.info("Friend deleted successfully from both users!", {
        userA: updatedUserA.username,
        userB: updatedUserB.username,
      });
      res.status(200).json({
        message: "Friend deleted successfully from both users!",
        userA_friendsList: updatedUserA.friendsList,
        userB_friendsList: updatedUserB.friendsList,
      });
    } else {
      logger.warn("User not found during friend removal");
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    logger.error("Error removing friend:", error);
    res.status(500).json({ message: "Error removing friend", error });
  }
};

//delete User and remove from any friends list
const deleteUser = async (req, res) => {
  if (!req.isAuthenticated())
    return res.status(401).json({
      error: "You are not logged in. Log in or create an account to continue.",
    });
  const username = req.user.username;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "User does not exist" });
  }

  const userToDelete = await User.findById(id);

  if (!userToDelete) {
    return res.status(404).json({ error: "User does not exist" });
  }
  // Check if user to be deleted is the same user who is requesting deletion, or if requesting user is an admin
  const activeUser = await User.findById(req.user._id);
  if (activeUser.userType != "admin" && username != userToDelete.username)
    return res.status(404).json({
      error: "You do not have the right privileges to delete this user",
    });
  try {
    await User.updateMany(
      { friendsList: userToDelete._id },
      { $pull: { friendsList: userToDelete._id } }
    );

    const deletedUser = await User.findByIdAndDelete(id);
    // remove any proctorStates associated with the deleted user
    await ProctorState.deleteMany({ user: id });
    // remove any scores associated with the deleted user
    await Score.deleteMany({ user: id })

    res.status(200).json({
      message: "User removed successfully",
      deletedUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error });
  }
};

//update User
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, password, name } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "User does not exist" });
  }

  try {
    const updates = {};
    if (username) updates.username = username;
    if (name) updates.name = name;

    if (password) {
      updates.password = await bcrypt.hash(password, saltRounds);
    }
    const updatedUser = await User.findOneAndUpdate(
      { _id: id },
      { $set: updates },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User does not exist" });
    }
    const activeUser = await User.findById(req.user._id);
    if (activeUser.userType != "admin" && username != updatedUser.username)
      return res.status(404).json({
        error: "You do not have the right privileges to update this user",
      });

    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Error updating user", error });
  }
};

// logout user
const logoutHandler = async (req, res) => {
  try {
    if (!req.isAuthenticated())
      return res.status(401).json({
        error:
          "You are not logged in. Log in or create an account to continue.",
      });
    const username = req.user.username;
    req.logout((err) => {
      if (err) {
        return next(err);
      }
      logger.info(username + " logged out successfully");
      return res.status(200).json({
        message: `${username} logged out successfully`,
      });
    });
  } catch (error) {
    logger.error("Logout error:", error);
    return res.status(500).json({ error: "An error occurred during logout" });
  }
};

// get friend list function
const getFriendList = async (user) => {
  // populate friends list
  await user.populate('friendsList');

  // make list of usernames
  var friendList = [];
  for (let i = 0; i < user.friendsList.length; i++ ) {
    friendList.push({ 
      user: user.friendsList[i].username 
    });
  }
  return friendList
}

// get friend list endpoint
const getFriendListEndpoint = async (req, res) => {
  try {
    const friendList = await getFriendList(req.user)
    res.status(200).json({ friendList })
  } catch (error) {
    logger.error("Friend-list error:", error);
    return res.status(500).json({ error: "An error occurred while fetching the friend list for " + req.user.username });
  }
}

// generate leaderboard function
const generateLeaderboard = async (user, quiz) => {
  // get list of users
  var userList = await getFriendList(user);
  userList.push({
    user: user.username
  })
  
  // find scores for each user for today's quiz
  var leaderboard = [];
  for (i = 0; i < userList.length; i++) {
    const { _id } = await User.findOne({ username: userList[i].user });
    const user_score = await Score.findOne({ user: _id, quiz: quiz._id })
    var score = -1;
    if (user_score) {
      score = user_score.score;
    }
    leaderboard.push({
      user: userList[i].user,
      score: score
    })
  }

  // sort leaderboard by score
  function compareScores( a, b ) {
    if(a.score > b.score ) { return -1; }
    if(a.score < b.score ) { return 1; }
    return 0;
  }
  leaderboard.sort( compareScores );

  // add rank values to the leaderboard
  // matching scores will receive the same ranking
  var rankCount = 1;
  for (i = 0; i < leaderboard.length; i++) {
    if ( i != 0 && leaderboard[i].score < leaderboard[i-1].score ) {
      rankCount++
    }
    leaderboard[i]["rank"] = rankCount;
  }

  return leaderboard
}

// generate leaderboard endpoint
const generateLeaderboardEndpoint = async (req, res) => {
  try {
    const quiz = proctorComp.getTodaysQuiz();
    const leaderboard = await generateLeaderboard(req.user, quiz)
    res.status(200).json({ leaderboard })
  } catch (error) {
    logger.error("Leaderboard error:", error);
    return res.status(500).json({ error: "An error occurred while fetching the leaderboard for " + req.user.username });
  }
}

module.exports = {
  getAllUsers,
  getUser,
  authenticateLogin,
  isAuthenticated,
  createUser,
  addFriend,
  deleteUser,
  removeFriend,
  updateUser,
  logoutHandler,
  getFriendList,
  getFriendListEndpoint,
  generateLeaderboard,
  generateLeaderboardEndpoint
};
