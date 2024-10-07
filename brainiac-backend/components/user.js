const User = require("../models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");
const passport = require("../passportConfig");

const saltRounds = 10;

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
  const { username, password, name, userType } = req.body;

  const sanitizedUsername = validator.escape(username).trim();
  const sanitizedName = validator.escape(name).trim();
  const sanitizedType = validator.escape(userType).trim();
  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await User.create({
      username: sanitizedUsername,
      password: hashedPassword,
      name: sanitizedName,
      userType: sanitizedType,
    });
    res.status(200).json(newUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const authenticateLogin = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return res.status(500).json({ error: "Server error" });
    }
    if (!user) {
      return res
        .status(401)
        .json({ error: info.message || "Invalid credentials" });
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return res.status(500).json({ error: "Login failed" });
      }

      return res.status(200).json({
        name: user.name,
        username: user.username,
        _id: user._id,
        message: "Logged in " + user.username,
      });
    });
  })(req, res, next);
};

const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next(); // User is authenticated, proceed to the next middleware/route handler
  }
  return res.status(401).json({ message: "User not authenticated" });
};

// const authenticateLogin = (req, res, next) => {
//   passport.authenticate("local", (err, user, info) => {
//     if (err) {
//       console.error("Passport authentication error:", err); // Log the error to track it
//       return res
//         .status(500)
//         .json({ error: "Server error during authentication" });
//     }
//     if (!user) {
//       console.log("Invalid credentials:", info); // Log invalid login attempts
//       return res
//         .status(401)
//         .json({ error: info?.message || "Invalid credentials" });
//     }

//     req.logIn(user, (loginErr) => {
//       if (loginErr) {
//         console.error("Error during login:", loginErr); // Log the error for debugging
//         return res.status(500).json({ error: "Login failed" });
//       }

//       // If login succeeds, return user info
//       return res.status(200).json({
//         name: user.name,
//         username: user.username,
//         _id: user._id,
//         message: "Logged in " + user.username,
//       });
//     });
//   })(req, res, next);
// };
// const addFriend = async (req, res) => {
//   const { user, friend } = req.body;
//   const activeUser = req.user;
//   try {
//     const userA = await User.findOne({ username: user });
//     const userB = await User.findOne({ username: friend });

//     if (!userA || !userB) {
//       return res
//         .status(404)
//         .json({ message: "One or both users do not exist" });
//     }
//     if (
//       activeUser.userType !== "admin" &&
//       activeUser.username !== userA.username
//     ) {
//       return res.status(403).json({
//         error: "You do not have the right privileges to add a friend",
//       });
//     }
//     if (user === friend) {
//       return res
//         .status(400)
//         .json({ message: "Cannot add yourself to the friends list" });
//     }

//     if (userA.friendsList.includes(userB._id)) {
//       return res.status(400).json({ message: "Friend is already added" });
//     }

//     const updatedUserA = await User.findByIdAndUpdate(
//       userA._id,
//       { $push: { friendsList: userB._id } },
//       { new: true }
//     );

//     const updatedUserB = await User.findByIdAndUpdate(
//       userB._id,
//       { $push: { friendsList: userA._id } },
//       { new: true }
//     );

//     if (updatedUserA && updatedUserB) {
//       res.status(200).json({
//         message: "Friend added successfully for both users!",
//         userA_friendsList: updatedUserA.friendsList,
//         userB_friendsList: updatedUserB.friendsList,
//       });
//     } else {
//       res.status(404).json({ message: "User not found" });
//     }
//   } catch (error) {
//     res.status(500).json({ message: "Error adding friend", error });
//   }
// };
const addFriend = async (req, res) => {
  const { user, friend } = req.body;
  const activeUser = req.user;

  try {
    console.log("Received request to add friend:", { user, friend });

    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    // Check if both users exist
    if (!userA || !userB) {
      return res
        .status(404)
        .json({ message: "One or both users do not exist" });
    }

    // Check if the active user has permission
    if (
      activeUser.userType !== "admin" &&
      activeUser.username !== userA.username
    ) {
      console.log("Permission denied for user:", activeUser.username);
      return res.status(403).json({
        error: "You do not have the right privileges to add a friend",
      });
    }

    // Check if the user is trying to add themselves
    if (user === friend) {
      return res
        .status(400)
        .json({ message: "Cannot add yourself to the friends list" });
    }

    // Check if the friend is already added
    if (userA.friendsList.includes(userB._id)) {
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
      return res.status(200).json({
        message: "Friend added successfully for both users!",
        userA_friendsList: updatedUserA.friendsList,
        userB_friendsList: updatedUserB.friendsList,
      });
    } else {
      return res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error adding friend", error: error.message });
  }
};

const removeFriend = async (req, res) => {
  const { user, friend } = req.body;
  const activeUser = req.user;

  try {
    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    // Check if both users exist
    if (!userA || !userB) {
      return res
        .status(404)
        .json({ message: "One or both users do not exist" });
    }

    // Check if the active user has permission
    if (
      activeUser.userType !== "admin" &&
      activeUser.username !== userA.username
    ) {
      console.log("Permission denied for user:", activeUser.username);
      return res.status(403).json({
        error: "You do not have the right privileges to delete a friend",
      });
    }
    // Check if the user is trying to delete themselves
    if (user === friend) {
      return res
        .status(400)
        .json({ message: "Cannot delete yourself from the friends list" });
    }

    // Check if the friend is already added
    if (!userA.friendsList.includes(userB._id)) {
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
      res.status(200).json({
        message: "Friend deleted successfully from both users!",
        userA_friendsList: updatedUserA.friendsList,
        userB_friendsList: updatedUserB.friendsList,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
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
      console.log(username + " logged out successfully");
      return res.status(200).json({
        message: `${username} logged out successfully`,
      });
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ error: "An error occurred during logout" });
  }
};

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
};
