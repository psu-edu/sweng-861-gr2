const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    friendsList: [
      {
        type: Schema.Types.ObjectId,
        ref: "User", // Refers to the User model for other users
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
