
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePersonalizedOffer = async (
  customerName: string,
  lastProduct: string,
  businessName: string
) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a marketing expert for a business in Raipur, India. 
      Customer Name: ${customerName}
      Last Product Purchased: ${lastProduct}
      Business Name: ${businessName}
      
      Generate a professional yet friendly WhatsApp marketing message in Hinglish (Hindi + English). 
      The message should thank them for their last purchase (${lastProduct}) and suggest a relevant complementary item or a special discount. 
      Include a "Namaste" and keep it under 150 characters.`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || `Namaste ${customerName}, hope you liked the ${lastProduct}! Visit ${businessName} again for new arrivals!`;
  } catch (error) {
    console.error("Gemini Error:", error);
    return `Namaste ${customerName}, thank you for shopping at ${businessName}. We have new stock of items you might like!`;
  }
};
