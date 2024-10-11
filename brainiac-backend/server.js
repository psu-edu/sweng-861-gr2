//server
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoute = require("./routes/user");
const proctorRoute = require("./routes/proctor");
const contentRoute = require("./routes/content");

const session = require("express-session");
const passport = require("./passportConfig");

const App = express();

// Retain session, and load current session if it exists.
App.use(
  session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
  })
);
App.use(passport.initialize());
App.use(passport.session());

//middleware
App.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  })
);
App.use(express.json());

//routes
App.use("/api/proctor", proctorRoute);
App.use("/api/user", userRoute);
App.use("/api/content", contentRoute);

//listen to port after db is connected check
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
