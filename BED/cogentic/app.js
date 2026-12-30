import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

app.post("/chat/sendMessage", (req, res) => {
  const { message } = req.body;
  // Here you would integrate with your LLM or any chat logic
  const reply = `Echo: ${message.content}`;
  res.json({ reply });
});
