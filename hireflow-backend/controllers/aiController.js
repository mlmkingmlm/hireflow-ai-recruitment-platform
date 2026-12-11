import gemini from "../config/gemini.js"
import { generateAIResponse } from "../services/ai/aiService.js";


export const testGemini = async (req, res) => {
    try {
        const response = await gemini.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Introduce yourself as the AI assistant of HireFlow AI in one sentence."
        })

        res.status(200).json({
            sucess: true,
            message: response.text
        })
    }
    catch (error) {
        console.error("Gemini Error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;

        if (
            !message ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid message.",
            });
        }

        const result = await generateAIResponse(message.trim(), req.user);

        return res.status(200).json({
            success: true,
            answer: result.answer,
            sources: result.sources,
            actions: result.actions,
        });

    } catch (error) {
        console.error("AI Chat Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate AI response.",
        });
    }
};

