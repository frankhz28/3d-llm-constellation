import google.generativeai as genai
from fastapi import HTTPException
from app.models.schemas import ChatRequest
from app.core.config import settings

API_KEY = settings.GEMINI_API_KEY

if API_KEY:
    genai.configure(api_key=API_KEY)
else:
    print("No se encontró GEMINI_API_KEY en las variables de entorno.")

async def generate_chat_response(request: ChatRequest) -> str:
    """
    Toma el esquema de petición validado, configura el modelo de Gemini,
    reconstruye el historial y genera la respuesta del personaje.
    """
    if not API_KEY:
        raise HTTPException(status_code=500, detail="El servidor no tiene configurada la API Key de Gemini.")

    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash-lite", 
            system_instruction=request.prompt_personaje
        )

        formatted_history = []
        for msg in request.history:
            formatted_history.append({
                "role": "user" if msg.role == "user" else "model",
                "parts": [msg.text]
            })

        chat = model.start_chat(history=formatted_history)

        response = chat.send_message(
            request.message,
            generation_config=genai.types.GenerationConfig(
                temperature=request.temperature,
                max_output_tokens=4096
            )
        )

        return response.text

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en el servicio de LLM: {str(e)}")