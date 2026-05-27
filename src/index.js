import express from "express";

import passport from "passport";
import cookieParser from "cookie-parser";
import session from "express-session";
import MongoStore from "connect-mongo";
import userRoutes from "./api/v1/routes/user.router.js";
import authRoutes from "./api/v1/routes/auth.roter.js";
import systemRoutes from "./api/v1/routes/system.router.js";
import connectDb from "./config/db.js";
import initializePassport from "./middleware/passport.config.js";
import { globalErrorHandler } from "./middleware/errorHandler.js";
import { env } from "./config/env.js";
// console.log(env);

//settings
const app = express();
app.set("PORT", env.port);

// middlewares base
initializePassport();
app.use(passport.initialize());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const registerRoutes = () => {
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/users", userRoutes);
  app.use("/api/v1/system", systemRoutes);

  app.get("/", (req, res) => {
    res.json({ title: "Home Page" });
  });

  app.use((req, res) => {
    res.status(404).json({
      error: "No encontrado",
      message: `La ruta ${req.method} ${req.originalUrl} no existe`,
    });
  });

  app.use(globalErrorHandler);
};
const startServer = async () => {
  await connectDb();

  app.use(
    session({
      store: MongoStore.create({
        mongoUrl: env.db_uri,
        ttl: 60000,
      }),
      secret: env.session_secret,
      resave: false,
      saveUninitialized: false,
    }),
  );
  app.use(passport.session());

  registerRoutes();

  app.listen(app.get("PORT"), () => {
    console.log(`Server on port http://localhost:${app.get("PORT")}`);
  });
};

startServer();
