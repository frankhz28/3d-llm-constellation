from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse
from app.services.llm_service import generate_chat_response

router = APIRouter()

@router.post("/chat", response_model=ChatResponse)
async def chat_with_character(request: ChatRequest):
    """
    Recibe un mensaje y el contexto del personaje, 
    y devuelve la respuesta generada por Gemini.
    """
    try:
        reply_text = await generate_chat_response(request)
        return ChatResponse(reply=reply_text, status="success")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en el endpoint de chat: {str(e)}")