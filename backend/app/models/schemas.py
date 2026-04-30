from pydantic import BaseModel, Field
from typing import List

class Message(BaseModel):
    role: str = Field(..., description="El rol del emisor: 'user' o 'model'")
    text: str = Field(..., description="El contenido del mensaje")

class ChatRequest(BaseModel):
    message: str = Field(..., description="El mensaje actual del usuario")
    prompt_personaje: str = Field(..., description="Las instrucciones del sistema (personalidad e historia)")
    history: List[Message] = Field(default=[], description="El historial previo de la conversación")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="Creatividad del modelo (0 a 2)")

class ChatResponse(BaseModel):
    reply: str = Field(..., description="La respuesta generada por el LLM")
    status: str = Field(default="success", description="Estado de la respuesta")