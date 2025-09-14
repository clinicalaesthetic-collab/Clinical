import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY is not set. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateReminderMessage = async (patientName: string, dateTime: Date): Promise<string> => {
  const time = dateTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const date = dateTime.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (!API_KEY) {
    // Fallback message if API key is not available
    return `Hola ${patientName}, te recordamos tu cita en Clinical AEsthetic para el ${date} a las ${time}. Para asegurar tu cupo, por favor responde a este mensaje con la palabra CONFIRMAR.`;
  }
  
  try {
    const prompt = `Genera un mensaje de recordatorio de cita para WhatsApp en español. Sé amigable y profesional.
      - Paciente: ${patientName}
      - Fecha: ${date}
      - Hora: ${time}
      - Clínica: Clinical AEsthetic
      - Tono: Amable pero directo.
      - Requisito MUY IMPORTANTE: El mensaje DEBE terminar obligatoriamente con la siguiente frase, sin ninguna modificación ni texto adicional después de ella: "Para asegurar tu cupo, por favor responde a este mensaje con la palabra CONFIRMAR."`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            temperature: 0.5,
            thinkingConfig: { thinkingBudget: 0 }
        }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating reminder message with Gemini:", error);
    // Provide a robust fallback template in case of API error
    return `Hola ${patientName}, te recordamos tu cita en Clinical AEsthetic para el ${date} a las ${time}. Para asegurar tu cupo, por favor responde a este mensaje con la palabra CONFIRMAR.`;
  }
};