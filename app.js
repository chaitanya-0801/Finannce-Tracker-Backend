import express from "express";
import dotenv from "dotenv";
import connectDB from "./Config/Database.js";
import router from "./Routes/Routes.js";
import cookieParser from "cookie-parser";

import swaggerUi from "swagger-ui-express";
import swaggerJsDoc from "swagger-jsdoc";

dotenv.config();

const app = express();
connectDB();
app.use(express.json());
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Transaction API",
      version: "1.0.0",
      description: "API for managing transactions",
    },
  },
  apis: ["./Routes/Routes.js"],
};

const swaggerSpec = swaggerJsDoc(options);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(cookieParser());

const PORT = process.env.PORT || 3000;

app.use("/api/v1", router);

app.get("/", (req, res) => {
  res.send("Hello !");
});

app.listen(PORT, () => {
  console.log(`Server Started at ${PORT}`);
});
