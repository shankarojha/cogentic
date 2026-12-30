import express from "express";
import cors from "cors";
import "dotenv/config";
import chatRouter from "./src/routers/chatRouter.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/chat", chatRouter);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
