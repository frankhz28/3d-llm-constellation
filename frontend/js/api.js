const API_BASE_URL = 'http://127.0.0.1:8000/api';

export class ApiService {
    constructor() {
        this.conversationHistory = [];
        this.temperature = 0.7;
    }

    /**
     * Envía un mensaje al backend para chatear con un personaje.
     * @param {string} message - El mensaje del usuario.
     * @param {string} systemPrompt - Las instrucciones de personalidad del personaje.
     * @returns {Promise<string>} - La respuesta del personaje (Gemini).
     */
    async sendChatMessage(message, systemPrompt) {
        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: message,
                    prompt_personaje: systemPrompt,
                    history: this.conversationHistory,
                    temperature: this.temperature
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Error de comunicación con el servidor.');
            }

            const data = await response.json();
            const reply = data.reply;

            this.updateHistory(message, reply);

            return reply;

        } catch (error) {
            console.error('Error en ApiService.sendChatMessage:', error);
            throw error;
        }
    }

    async sendWelcomeMessage(systemPrompt) {
        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: "Preséntate brevemente con tu frase iconica (máximo 2 oraciones) a quien te visita desde el futuro.",
                    prompt_personaje: systemPrompt,
                    history: [],
                    temperature: this.temperature
                })
            });

            if (!response.ok) throw new Error('No se pudo generar el saludo.');
            
            const data = await response.json();
            return data.reply;

        } catch (error) {
            console.error('Error al solicitar saludo:', error);
            return 'Saludos. Estoy listo para conversar.';
        }
    }

    updateHistory(userMessage, modelReply) {
        this.conversationHistory.push(
            { role: 'user', text: userMessage },
            { role: 'model', text: modelReply }
        );

        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }
    }

    clearHistory() {
        this.conversationHistory = [];
    }

    setTemperature(value) {
        this.temperature = Math.max(0, Math.min(2, value));
    }
}