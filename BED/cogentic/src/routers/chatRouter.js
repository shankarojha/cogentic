import express from "express";
import GeminiProvider from "../providers/geminiProvider.js";
const router = express.Router();

//sample router
router.post("/sendMessage", async (req, res) => {
  const message =
    typeof req.body.message === "string"
      ? req.body.message
      : req.body.message?.text;
  const isInteraction =
    req.body.interactionMode ?? req.body.isInteraction ?? false;
  const previousInteractionId = req.body.previousInteractionId;
  const history = Array.isArray(req.body.history) ? req.body.history : [];
  if (!message) {
    return res.status(400).send("Message is required");
  }
  try {
    const geminiAi = new GeminiProvider(
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_MODEL_NAME,
    );

    if (isInteraction) {
      const aiResponse = await geminiAi.generateResponseInteraction(
        message,
        previousInteractionId,
      );
      const response = {
        reply: aiResponse.text,
        interactionId: aiResponse.interactionId,
      };
      res.status(200).json(response);
    } else {
      const aiResponse = await geminiAi.generateResponse(message, history);
      const response = { reply: aiResponse };
      res.status(200).json(response);
    }
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).send("Internal Server Error");
  }
});

export default router;
