import express from "express";
import GeminiProvider from "../providers/geminiProvider.js";
const router = express.Router();

//sample router
router.get("/chat/sendMessage", async (req, res) => {
  const message = req.query.message;
  const isInteraction = req.body.isInteraction || false;
  if (!message) {
    return res.status(400).send("Message is required");
  }
  try {
    const geminiAi = new GeminiProvider(
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_MODEL_NAME,
    );

    if (isInteraction) {
      const aiResponse = await geminiAi.generateResponseInteraction(message);
      const response = { reply: aiResponse };
      res.status(200).json(response);
    } else {
      const aiResponse = await geminiAi.generateResponse(message);
      const response = { reply: aiResponse };
      res.status(200).json(response);
    }
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).send("Internal Server Error");
  }
});

export default router;
