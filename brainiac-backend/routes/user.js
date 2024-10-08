const express = require("express");

const router = express.Router();

const {
  authenticateLogin,
  isAuthenticated,
  createUser,
  addFriend,
  getAllUsers,
  getUser,
  deleteUser,
  removeFriend,
  updateUser,
  logoutHandler,
} = require("../components/user");

router.get("/", getAllUsers);

router.get("/:id", getUser);

router.post("/", createUser);

router.post("/login", authenticateLogin);

router.post("/logout", isAuthenticated, logoutHandler);

router.post("/add-friend", isAuthenticated, addFriend);

router.post("/remove-friend", isAuthenticated, removeFriend);

router.delete("/:id", isAuthenticated, deleteUser);

router.patch("/:id", isAuthenticated, updateUser);

module.exports = router;
