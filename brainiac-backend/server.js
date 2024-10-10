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

const app = express();

// Retain session, and load current session if it exists.
app.use(
  session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);
app.use(passport.initialize());
app.use(passport.session());

//middleware
app.use(
  cors({
    origin: "http://localhost",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  })
);
app.use(express.json());

//routes
app.use("/api/proctor", proctorRoute);
app.use("/api/user", userRoute);
app.use("/api/content", contentRoute);

//listen to port after db is connected check
mongoose
  .connect(process.env.MONGO_DB)
  .then(() => {
    if (process.env.NODE_ENV != "test") {
      console.log("DB is connected");
    }
    app.listen(process.env.PORT, (error) => {
      if (process.env.NODE_ENV != "test") {
        if (!error) {
          console.log("Server is running on port " + process.env.PORT);
        } else {
          console.log("Error, server cannot start", error);
        }
      }
    });
  })
  .catch((error) => {
    console.log("Error: Cannot connect to the database", error);
  });
module.exports = app;
