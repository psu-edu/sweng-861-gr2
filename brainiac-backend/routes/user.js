const express = require("express");

const router = express.Router();

const {
  authenticateLogin,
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

router.post("/logout", logoutHandler);

router.post("/add-friend", (req, res) => {
  const { user, friend } = req.body;
  addFriend(user, friend, res);
});

router.post("/remove-friend", (req, res) => {
  const { user, friend } = req.body;
  removeFriend(user, friend, res);
});

router.delete("/:id", deleteUser);

router.patch("/:id", updateUser);

module.exports = router;
