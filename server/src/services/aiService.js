const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

/**
 * Generates 5 daily missions based on user context.
 * Strictly excludes exercise/gym missions.
 */
async function generateDailyMissions(context = {}) {
    const today = new Date().toISOString().split('T')[0];
    const dayOfWeek = new Date().toLocaleDateString('es-ES', { weekday: 'long' });

    const prompt = `
    Genera exactamente 5 misiones diarias pequeñas y realizables para una app de bienestar.
    Fecha: ${today} (${dayOfWeek})
    
    Reglas:
    1. NO incluyas ejercicios físicos ni gimnasio (eso se maneja aparte).
    2. Enfócate en: bienestar emocional, productividad pequeña, hidratación, orden, conexión social, descanso.
    3. Formato JSON: un array de objetos con { "type": "category", "title": "Título corto", "description": "Breve descripción motivadora", "difficulty": "easy" | "medium" | "hard" }.
    4. Categorías permitidas: "water", "emotional", "productivity", "social", "rest".
    5. Idioma: Español.
    6. Contexto del usuario: ${JSON.stringify(context)}
    7. Devuelve SOLO el JSON válido, sin markdown.
    8. IMPORTANTE: Genera misiones ÚNICAS y VARIADAS cada día. Usa la fecha para inspirarte.
    9. Devuelve exactamente 5 misiones diferentes.
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    } catch (error) {
        console.error("AI Mission Generation Error:", error);
        // Fallback missions if AI fails - now 5 missions
        return [
            { type: "water", title: "Bebe un vaso de agua", description: "Empieza hidratándote", difficulty: "easy" },
            { type: "productivity", title: "Organiza tu espacio", description: "5 minutos de orden", difficulty: "medium" },
            { type: "emotional", title: "Respira profundo", description: "3 respiraciones conscientes", difficulty: "easy" },
            { type: "social", title: "Envía un mensaje", description: "A alguien que aprecies", difficulty: "easy" },
            { type: "rest", title: "Pausa activa", description: "Estírate 2 minutos", difficulty: "easy" }
        ];
    }
}

/**
 * Generates a reflective journal question.
 */
async function generateJournalQuestion(context = {}) {
    const prompt = `
    Genera una única pregunta reflexiva para el diario personal de hoy.
    Reglas:
    1. Debe ser profunda pero simple de responder.
    2. Enfocada en gratitud, autoconocimiento o calma.
    3. Idioma: Español.
    4. Devuelve SOLO el texto de la pregunta, sin comillas extra ni formato.
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error("AI Journal Question Error:", error);
        return "¿Qué fue lo mejor de tu día hoy?";
    }
}

module.exports = {
    generateDailyMissions,
    generateJournalQuestion
};
