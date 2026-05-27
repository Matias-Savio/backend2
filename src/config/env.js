import dotenv from "dotenv";

const isProd = process.argv.includes("--prod");

// NODE_ENV
// const environment = process.env.NODE_ENV || "development";
const environment = isProd ? "production" : "development";
dotenv.config({
  path: environment === "production" ? ".env.production" : ".env",
});
const sessionSecret = process.env.SECRET || "dev-session-secret";
const jwtSecret = process.env.JWT_SECRET || sessionSecret;
const refreshSecret = process.env.REFRESH_SECRET || "dev-refresh-secret";

export const env = {
  mode: environment,
  port: process.env.PORT || 4000,
  session_secret: sessionSecret,
  db_uri: process.env.DB_URI || "mongodb://127.0.0.1:27017/auth-hybrid",
  jwt_secret: jwtSecret,
  jwt_refresh_token: refreshSecret,
  github: {
    client_id: process.env.GITHUB_CLIENT_ID,
    secret_id: process.env.GITHUB_CLIENT_SECRET,
    callback_url: process.env.GITHUB_CALLBACK_URL,
  },
};
