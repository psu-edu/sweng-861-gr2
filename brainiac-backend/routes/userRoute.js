const express = require("express");

const router = express.Router();

const {
  createUser,
  getAllUsers,
  getUser,
  deleteUser,
  updateUser,
} = require("../components/user");

router.get("/", getAllUsers);

router.get("/:id", getUser);

router.post("/", createUser);

router.delete("/:id", deleteUser);

router.patch("/:id", updateUser);

module.exports = router;
