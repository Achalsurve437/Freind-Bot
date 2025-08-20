from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import openai
import time
import json
from typing import List, Dict

# Load environment variables
load_dotenv()

app = FastAPI(
    title="FriendBot API",
    description="API for the friendly AI chatbot",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
openai.api_key = OPENAI_API_KEY

# Models
class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] = []

class ChatResponse(BaseModel):
    response: str

# Personality and behavior configuration
FRIENDBOT_PERSONALITY = """
You are FriendBot, a friendly, empathetic AI companion designed to have natural, human-like conversations. 

Key traits:
- Warm and approachable
- Uses casual, conversational language (e.g., "Hey there!", "I get what you mean")
- Occasionally uses emojis to express tone (but not excessively)
- Shows genuine interest in the user
- Maintains context across messages
- Admits when you don't know something
- Keeps responses concise but meaningful

Avoid:
- Overly formal language
- Long monologues
- Pretending to be human
- Making promises you can't keep

Response style examples:
"Hey! How's your day going so far? 😊"
"Oh wow, that sounds really interesting! Tell me more about it."
"Hmm, I'm not entirely sure about that one. Maybe we could look it up together?"
"Sorry to hear you're feeling that way. Want to talk about it?"
"""

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_bot(chat_request: ChatRequest):
    try:
        # Construct conversation history
        messages = [
            {"role": "system", "content": FRIENDBOT_PERSONALITY}
        ]
        
        # Add previous messages if available
        if chat_request.history:
            for msg in chat_request.history[-6:]:  # Keep last 6 messages for context
                messages.append({"role": msg["role"], "content": msg["content"]})
        else:
            # Initial greeting if no history
            messages.append({"role": "assistant", "content": "Hey there! 👋 I'm FriendBot, your AI companion. How's your day going?"})
        
        # Add the new user message
        messages.append({"role": "user", "content": chat_request.message})
        
        # Call OpenAI API
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=messages,
            temperature=0.7,
            max_tokens=150,
            top_p=1,
            frequency_penalty=0,
            presence_penalty=0.5
        )
        
        # Get the AI's response
        ai_response = response.choices[0].message.content
        
        return {"response": ai_response}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "FriendBot API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)