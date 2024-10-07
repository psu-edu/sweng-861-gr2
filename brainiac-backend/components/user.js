const User = require("../models/User");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const validator = require("validator");

const saltRounds = 10;

//get all Users
const getAllUsers = async (req, res) => {
  const allUsers = await User.find({}).sort({ createdAt: -1 });
  res.status(200).json(allUsers);
};
// get single User
const getUser = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "User does not exist" });
  }
  const singleUser = await User.findById(id);

  if (!singleUser) {
    return res.status(404).json({ error: "User does not exist" });
  }

  res.status(200).json(singleUser);
};
//create new User

const createUser = async (req, res) => {
  const { username, password, name } = req.body;

  const sanitizedUsername = validator.escape(username).trim();
  const sanitizedName = validator.escape(name).trim();

  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await User.create({
      username: sanitizedUsername,
      password: hashedPassword,
      name: sanitizedName,
    });
    res.status(200).json(newUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const authenticateLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Check if the user exists
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if the password matches (assuming passwords are hashed)
    const isMatch = await bcrypt.compare(password, user.password); // Use bcrypt to compare hashed passwords

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid Password" });
    }

    // If the username and password are correct, return user data (exclude password)
    return res.status(200).json({
      name: user.name,
      username: user.username,
      _id: user._id,
      message: "Logged in " + user.username,
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};

const addFriend = async (user, friend, res) => {
  try {
    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    if (!userA || !userB) {
      return res
        .status(404)
        .json({ message: "One or both users do not exist" });
    }

    if (user === friend) {
      return res
        .status(400)
        .json({ message: "Cannot add yourself to the friends list" });
    }

    if (userA.friendsList.includes(userB._id)) {
      return res.status(400).json({ message: "Friend is already added" });
    }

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
      res.status(200).json({
        message: "Friend added successfully for both users!",
        userA_friendsList: updatedUserA.friendsList,
        userB_friendsList: updatedUserB.friendsList,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error adding friend", error });
  }
};

const removeFriend = async (user, friend, res) => {
  try {
    const userA = await User.findOne({ username: user });
    const userB = await User.findOne({ username: friend });

    if (!userA || !userB) {
      return res.status(404).json({ message: "UserB does not exist" });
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
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "User does not exist" });
  }

  userToDelete = await User.findById(id);

  if (!userToDelete) {
    return res.status(404).json({ error: "User does not exist" });
  }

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
    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Error updating user", error });
  }
};

module.exports = {
  getAllUsers,
  getUser,
  authenticateLogin,
  createUser,
  addFriend,
  deleteUser,
  removeFriend,
  updateUser,
};
