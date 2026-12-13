require('dotenv').config()
const express = require("express");
const connectDb = require("./config/database");
const cookieParser = require('cookie-parser');
const cors = require('cors')
const http = require('http')
const initializeSocket = require('./utils/socket')


const app = express();
const port = process.env.PORT;

app.use(cors({ origin: "http://localhost:5173", credentials: true }))
app.use(express.json())
app.use(cookieParser())

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
const chatRouter = require("./routes/chat");

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", chatRouter);

const server = http.createServer(app);

initializeSocket(server);

connectDb()
  .then(() => {
    console.log("connect to DB successfully");
    server.listen(port, () => {
      console.log(`app listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.log(`DB connection error ${err}`);
  });
