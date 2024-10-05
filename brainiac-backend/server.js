//server
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const App = express();

App.use(cors());
App.use(express.json());

mongoose
  .connect(process.env.MONGO_DB)
  .then(() => {
    console.log("DB is connected");
    App.listen(process.env.PORT, (error) => {
      if (!error) {
        console.log("Server is running on port " + process.env.PORT);
      } else {
        console.log("Error, server cannot start", error);
      }
    });
  })
  .catch((error) => {
    console.log("Error: Cannot connect to the database", error);
  });
