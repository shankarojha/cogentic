import { GoogleGenAI } from "@google/genai";

class GeminiProvider {
  constructor(apiKey, modelName) {
    if (!apiKey) {
      throw new Error("API KEY is required");
    }

    if (!modelName) {
      throw new Error("Model Name is missing");
    }

    this.apiKey = apiKey;
    this.modelName = modelName;
    this.ai = new GoogleGenAI({
      apiKey: this.apiKey,
    });
  }

  async generateResponse(prompt) {
    try {
      const response = await this.ai.generateContent({
        model: this.modelName,
        input: prompt,
        // config: {
        //   systemInstruction: "You are a helpful assistant.",
        //   thinkingConfig: {
        //     thinkingBudget: 0, //disable thinking
        //   },
        // },
      });

      return response.text;
    } catch (error) {
      console.error("Error generating response:", error);
      throw error;
    }
  }

  async generateResponseInteraction(prompt, previousInteractionId = undefined) {
    if (!prompt) {
      throw new Error("Prompt is required");
    }

    const aiResponse = await this.ai.interactions.create({
      model: this.modelName,
      input: prompt,
      ...(previousInteractionId && {
        previous_interaction_id: previousInteractionId,
      }),
    });

    const text = aiResponse.output_text?.trim();
    if (!text) {
      throw new Error("No text response returned from Gemini.");
    }

    return {
      text,
      interactionId: aiResponse.id,
    };
  }
}

export default GeminiProvider;
