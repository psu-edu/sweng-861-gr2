require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cron = require("node-cron");

const contentComp = require("./components/content")

const userRoute = require("./routes/user");
const proctorRoute = require("./routes/proctor");
const contentRoute = require("./routes/content");
const friendRoutes = require("./routes/friends");

const session = require("express-session");
const passport = require("./passportConfig");

const winston = require("winston");
const app = express();

const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  defaultMeta: { service: "content-api" },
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

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api/proctor", proctorRoute);
app.use("/api/user", userRoute);
app.use("/api/content", contentRoute);
app.use("/api/friends", friendRoutes); // Added friend routes

// Listen to port after DB is connected
mongoose
  .connect(process.env.MONGO_DB)
  .then(async () => {
    if (process.env.NODE_ENV != "test") {
      logger.info("DB is connected");
      // On startup, after connecting to the database, make sure that 
      // there is a quiz for today and for the next 2 days
      logger.info("Checking that upcoming quizzes are available...")
      await contentComp.generateUpcomingQuizzes(2);
      logger.info("Scheduling cron to auto-generate quizzes daily at 00:01:00...")
      cron.schedule('0 1 0 * * *', async () => {
        await contentComp.generateUpcomingQuizzes(2);
      })
    }
    app.listen(process.env.PORT, (error) => {
      if (process.env.NODE_ENV !== "test") {
        if (!error) {
          logger.info("Server is running on port " + process.env.PORT);
        } else {
          logger.error("Error, server cannot start", error);
        }
      }
    });
  })
  .catch((error) => {
    logger.error("Error: Cannot connect to the database", error);
  });

module.exports = app;
