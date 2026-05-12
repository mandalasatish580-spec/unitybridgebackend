var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var cors = require('cors');
var dotenv = require("dotenv").config();

var mongoose = require('mongoose');

var usersRouter = require("./routes/usersRoutes");
var adminRouter = require("./routes/adminRoutes");
var eventRouter = require("./routes/eventRoutes");
var monitorRouter = require("./routes/monitorRoutes");
var attendanceRouter = require("./routes/attendanceRoutes");
var registrationRouter = require("./routes/registrationRoutes");
require("./cron/certificateCron");
var app = express();

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully ✅"))
  .catch((err) => console.log(err));

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");


app.use(logger("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/users", usersRouter);
app.use("/admin", adminRouter);
app.use("/event", eventRouter);
app.use("/monitor", monitorRouter);
app.use("/attendance", attendanceRouter);
app.use("/registration", registrationRouter);


// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {

  res.status(err.status || 500);

  res.json({
    success: false,
    message: err.message,
  });

});

module.exports = app;