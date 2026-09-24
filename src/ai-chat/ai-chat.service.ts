import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiChatService {
  private readonly logger = new Logger(AiChatService.name);
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async sendMessage(history: any[], message: string): Promise<string> {
    try {
      // Format history for Gemini API
      const formattedHistory = history.map((msg) => {
        // Map common role names to 'user' or 'model'
        const role = msg.role === 'model' || msg.role === 'ai' || msg.role === 'assistant'
          ? 'model'
          : 'user';

        return {
          role,
          parts: [{ text: msg.content || msg.text || '' }]
        };
      });

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          ...formattedHistory,
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction: 'You are a helpful assistant for a mungo services application named Pet. You can help users with pet-related questions, booking services, and general support.',
        }
      });

      return response.text || 'Sorry, I could not generate a response.';
    } catch (error) {
      this.logger.error('Error processing message with Gemini:', error);
      return 'Sorry, an error occurred on the backend while communicating with AI.';
    }
  }
}
