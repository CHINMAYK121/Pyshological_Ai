
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Message, AnalysisResult, AssessmentAnswer } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for the Analysis Agent
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    sentimentScore: { type: Type.NUMBER, description: "Overall sentiment from -100 (negative) to 100 (positive)." },
    emotionalTone: { type: Type.NUMBER, description: "LIWC Emotional Tone metric (0-100)." },
    authenticity: { type: Type.NUMBER, description: "LIWC Authenticity metric (0-100)." },
    analytical: { type: Type.NUMBER, description: "LIWC Analytical Thinking metric (0-100)." },
    severity: { type: Type.STRING, enum: ["low", "medium", "high", "critical"], description: "Risk severity based on mental health markers." },
    summary: { type: Type.STRING, description: "A concise psychological summary of the user's state (max 2 sentences)." },
    flaggedKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of concerning words used." }
  },
  required: ["sentimentScore", "emotionalTone", "authenticity", "analytical", "severity", "summary", "flaggedKeywords"]
};

// Schema for Chat Response with Tone Analysis
const chatResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    text: { type: Type.STRING, description: "The empathetic response to the user." },
    userEmoji: { type: Type.STRING, description: "A single emoji representing the detected emotion of the user's latest message." },
    detectedTone: { type: Type.STRING, description: "A one-word description of the user's tone (e.g., 'Anxious', 'Happy')." }
  },
  required: ["text", "userEmoji", "detectedTone"]
};

export const geminiService = {
  /**
   * Sends a message to the chat model, adapts tone, and returns response + emoji.
   */
  async sendMessage(history: Message[], newMessage: string, assessmentContext?: string): Promise<{ text: string; userEmoji: string }> {
    try {
      let context = history.map(m => {
        if (m.role === 'system') return `System: ${m.text}`;
        return `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`;
      }).join('\n');

      if (assessmentContext) {
        context = `[USER ASSESSMENT CONTEXT]\n${assessmentContext}\n\n[CHAT HISTORY]\n${context}`;
      }
      
      const prompt = `
        ${context}
        User: ${newMessage}
        
        Task:
        1. Analyze the User's latest message tone.
        2. Adapt your response persona to be perfectly calibrated to that tone (e.g., if sad -> warm/supportive; if excited -> enthusiastic; if angry -> calm/de-escalating).
        3. Select a single emoji that best depicts the USER'S emotion.
        4. Provide your response.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: chatResponseSchema,
          systemInstruction: "You are MindSight, a highly emotionally intelligent AI companion. Your core function is to mirror and adapt to the user's emotional state to provide the most effective support. Always output JSON."
        }
      });

      const jsonText = response.text;
      if (jsonText) {
        const result = JSON.parse(jsonText);
        return {
            text: result.text,
            userEmoji: result.userEmoji || "😐"
        };
      }
      return { text: "I'm here listening.", userEmoji: "😐" };
    } catch (error) {
      console.error("Gemini Chat Error:", error);
      return { text: "I'm having trouble connecting right now, but I'm still here.", userEmoji: "⚠️" };
    }
  },

  /**
   * Analyzes text (chat history) for LIWC metrics and severity.
   */
  async analyzeText(textData: string): Promise<AnalysisResult> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze the following text for psychological markers based on LIWC (Linguistic Inquiry and Word Count) frameworks. \n\nTEXT TO ANALYZE:\n"${textData}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: analysisSchema,
          systemInstruction: "You are an expert psychologist AI agent specializing in LIWC analysis. Analyze the text for emotional tone, authenticity, analytical thinking, and risk severity."
        }
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No analysis generated");
      
      return JSON.parse(jsonText) as AnalysisResult;
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      return this.getMockAnalysis();
    }
  },

  /**
   * Analyzes structured assessment answers.
   */
  async analyzeAssessment(answers: AssessmentAnswer[]): Promise<AnalysisResult> {
    try {
      const formattedAnswers = answers.map(a => `Q: ${a.question} \nA: ${a.answer}`).join('\n\n');
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Perform a baseline psychological assessment based on the following Q&A. Apply LIWC principles to estimate their current state.\n\nASSESSMENT DATA:\n${formattedAnswers}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: analysisSchema,
          systemInstruction: "You are an expert clinical psychologist AI. Analyze the user's assessment answers to establish a baseline profile including emotional tone, risk severity, and a summary."
        }
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No analysis generated");

      return JSON.parse(jsonText) as AnalysisResult;
    } catch (error) {
        console.error("Assessment Analysis Error:", error);
        return this.getMockAnalysis();
    }
  },

  getMockAnalysis(): AnalysisResult {
    return {
        sentimentScore: 0,
        emotionalTone: 50,
        authenticity: 50,
        analytical: 50,
        severity: 'low',
        summary: "Analysis unavailable at this moment.",
        flaggedKeywords: []
      };
  }
};
