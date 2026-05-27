import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { env } from "./env.js";

export default async function connectDb() {
  try {
    if (!env.db_uri || env.db_uri.includes("127.0.0.1:27017")) {
      const mongod = await MongoMemoryServer.create();
      env.db_uri = await mongod.getUri();
      console.log("MongoMemoryServer listo en", env.db_uri);
    }

    await mongoose.connect(env.db_uri);
    console.log("Conexion establecida");
  } catch (error) {
    console.error(`Error al conectarse a la db: ${error.message}`);
    process.exit(1);
  }
}
