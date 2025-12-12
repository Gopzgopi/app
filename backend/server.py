from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Body
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai import OpenAITextToSpeech, OpenAISpeechToText
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
import base64
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

EMERGENT_LLM_KEY = os.getenv('EMERGENT_LLM_KEY')
JWT_SECRET = os.getenv('JWT_SECRET', 'default_secret_key')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    password_hash: str = ""
    learning_style: str = "visual"
    mood: str = "neutral"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    id: str
    email: str
    name: str
    learning_style: str
    mood: str

class LearningKit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    content: str
    summary: str = ""
    language: str = "en"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Flashcard(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kit_id: str
    question: str
    answer: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AudioLesson(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kit_id: str
    audio_base64: str
    text: str
    duration: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DoodleImage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kit_id: str
    image_base64: str
    prompt: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    kit_id: str
    role: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StudySession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    kit_id: str
    scheduled_date: str
    topic: str
    suggestions: List[str] = []
    completed: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        'user_id': user_id,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=['HS256'])
        user_id = payload['user_id']
        user_doc = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user_doc:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user_doc)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        name=user_data.name,
        password_hash=hash_password(user_data.password)
    )
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    
    token = create_token(user.id)
    return {"token": token, "user": UserProfile(**user.model_dump())}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = User(**user_doc)
    if not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user.id)
    return {"token": token, "user": UserProfile(**user.model_dump())}

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return UserProfile(**current_user.model_dump())

@api_router.put("/user/learning-style")
async def update_learning_style(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"learning_style": data.get("learning_style", "visual")}}
    )
    return {"success": True}

@api_router.put("/user/mood")
async def update_mood(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"mood": data.get("mood", "neutral")}}
    )
    return {"success": True}

@api_router.post("/kits")
async def create_kit(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    kit = LearningKit(
        user_id=current_user.id,
        title=data.get("title", "Untitled Kit"),
        content=data.get("content", ""),
        language=data.get("language", "en")
    )
    doc = kit.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.kits.insert_one(doc)
    return kit

@api_router.get("/kits", response_model=List[LearningKit])
async def get_kits(current_user: User = Depends(get_current_user)):
    kits = await db.kits.find({"user_id": current_user.id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for kit in kits:
        if isinstance(kit.get('created_at'), str):
            kit['created_at'] = datetime.fromisoformat(kit['created_at'])
    return kits

@api_router.get("/kits/{kit_id}")
async def get_kit(kit_id: str, current_user: User = Depends(get_current_user)):
    kit_doc = await db.kits.find_one({"id": kit_id, "user_id": current_user.id}, {"_id": 0})
    if not kit_doc:
        raise HTTPException(status_code=404, detail="Kit not found")
    if isinstance(kit_doc.get('created_at'), str):
        kit_doc['created_at'] = datetime.fromisoformat(kit_doc['created_at'])
    return LearningKit(**kit_doc)

@api_router.post("/generate/summary")
async def generate_summary(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        content = data.get("content", "")
        learning_style = data.get("learning_style", current_user.learning_style)
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"summary_{uuid.uuid4()}",
            system_message=f"You are an expert educational assistant. Create concise, clear summaries optimized for {learning_style} learners. Use bullet points and clear structure."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=f"Create a comprehensive summary of the following content:\n\n{content}")
        summary = await chat.send_message(user_message)
        
        return {"summary": summary}
    except Exception as e:
        logger.error(f"Summary generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate/flashcards")
async def generate_flashcards(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        content = data.get("content", "")
        kit_id = data.get("kit_id")
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"flashcards_{uuid.uuid4()}",
            system_message="You are an expert at creating educational flashcards. Generate 5-10 flashcards with clear questions and concise answers. Return ONLY a JSON array with objects containing 'question' and 'answer' fields. No additional text."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=f"Create flashcards from this content:\n\n{content}")
        response = await chat.send_message(user_message)
        
        try:
            flashcards_data = json.loads(response)
        except:
            flashcards_data = []
            lines = response.split('\n')
            for i in range(0, len(lines), 2):
                if i + 1 < len(lines):
                    q = lines[i].replace('Q:', '').replace('Question:', '').strip()
                    a = lines[i+1].replace('A:', '').replace('Answer:', '').strip()
                    if q and a:
                        flashcards_data.append({"question": q, "answer": a})
        
        flashcards = []
        for fc_data in flashcards_data[:10]:
            flashcard = Flashcard(
                kit_id=kit_id,
                question=fc_data.get("question", ""),
                answer=fc_data.get("answer", "")
            )
            doc = flashcard.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.flashcards.insert_one(doc)
            flashcards.append(flashcard)
        
        return {"flashcards": flashcards}
    except Exception as e:
        logger.error(f"Flashcard generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/flashcards/{kit_id}", response_model=List[Flashcard])
async def get_flashcards(kit_id: str, current_user: User = Depends(get_current_user)):
    flashcards = await db.flashcards.find({"kit_id": kit_id}, {"_id": 0}).to_list(100)
    for fc in flashcards:
        if isinstance(fc.get('created_at'), str):
            fc['created_at'] = datetime.fromisoformat(fc['created_at'])
    return flashcards

@api_router.post("/generate/audio")
async def generate_audio(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        text = data.get("text", "")
        kit_id = data.get("kit_id")
        
        if len(text) > 4000:
            text = text[:4000]
        
        tts = OpenAITextToSpeech(api_key=EMERGENT_LLM_KEY)
        audio_bytes = await tts.generate_speech(
            text=text,
            model="tts-1",
            voice="nova"
        )
        
        audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
        
        audio_lesson = AudioLesson(
            kit_id=kit_id,
            audio_base64=audio_base64,
            text=text,
            duration=len(text) * 0.05
        )
        doc = audio_lesson.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.audio_lessons.insert_one(doc)
        
        return {"audio": audio_lesson}
    except Exception as e:
        logger.error(f"Audio generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/audio/{kit_id}")
async def get_audio(kit_id: str, current_user: User = Depends(get_current_user)):
    audio_doc = await db.audio_lessons.find_one({"kit_id": kit_id}, {"_id": 0})
    if not audio_doc:
        return None
    if isinstance(audio_doc.get('created_at'), str):
        audio_doc['created_at'] = datetime.fromisoformat(audio_doc['created_at'])
    return AudioLesson(**audio_doc)

@api_router.post("/generate/images")
async def generate_images(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        content = data.get("content", "")
        kit_id = data.get("kit_id")
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"image_prompt_{uuid.uuid4()}",
            system_message="You are an expert at creating image prompts for educational illustrations. Create 3 short, descriptive prompts (max 50 words each) for educational doodle-style illustrations based on the content. Return ONLY a JSON array of strings."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=f"Create image prompts for:\n\n{content[:500]}")
        response = await chat.send_message(user_message)
        
        try:
            prompts = json.loads(response)
        except:
            prompts = ["Educational illustration", "Learning concept visual", "Study diagram"]
        
        image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)
        images = []
        
        for prompt in prompts[:3]:
            try:
                image_bytes_list = await image_gen.generate_images(
                    prompt=f"Educational doodle illustration: {prompt}",
                    model="gpt-image-1",
                    number_of_images=1
                )
                
                if image_bytes_list and len(image_bytes_list) > 0:
                    image_base64 = base64.b64encode(image_bytes_list[0]).decode('utf-8')
                    
                    doodle = DoodleImage(
                        kit_id=kit_id,
                        image_base64=image_base64,
                        prompt=prompt
                    )
                    doc = doodle.model_dump()
                    doc['created_at'] = doc['created_at'].isoformat()
                    await db.doodle_images.insert_one(doc)
                    images.append(doodle)
            except Exception as img_error:
                logger.error(f"Individual image generation error: {str(img_error)}")
                continue
        
        return {"images": images}
    except Exception as e:
        logger.error(f"Image generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/images/{kit_id}", response_model=List[DoodleImage])
async def get_images(kit_id: str, current_user: User = Depends(get_current_user)):
    images = await db.doodle_images.find({"kit_id": kit_id}, {"_id": 0}).to_list(100)
    for img in images:
        if isinstance(img.get('created_at'), str):
            img['created_at'] = datetime.fromisoformat(img['created_at'])
    return images

@api_router.post("/chat/message")
async def send_chat_message(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        kit_id = data.get("kit_id")
        message = data.get("message", "")
        
        kit_doc = await db.kits.find_one({"id": kit_id}, {"_id": 0})
        if not kit_doc:
            raise HTTPException(status_code=404, detail="Kit not found")
        
        context = kit_doc.get("summary", kit_doc.get("content", ""))[:2000]
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"chat_{kit_id}_{current_user.id}",
            system_message=f"You are a helpful AI tutor. Use this context to answer questions:\n\n{context}\n\nProvide clear, educational responses."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=message)
        response = await chat.send_message(user_message)
        
        user_msg = ChatMessage(
            user_id=current_user.id,
            kit_id=kit_id,
            role="user",
            content=message
        )
        ai_msg = ChatMessage(
            user_id=current_user.id,
            kit_id=kit_id,
            role="assistant",
            content=response
        )
        
        user_doc = user_msg.model_dump()
        user_doc['created_at'] = user_doc['created_at'].isoformat()
        await db.chat_messages.insert_one(user_doc)
        
        ai_doc = ai_msg.model_dump()
        ai_doc['created_at'] = ai_doc['created_at'].isoformat()
        await db.chat_messages.insert_one(ai_doc)
        
        return {"response": response}
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/chat/history/{kit_id}", response_model=List[ChatMessage])
async def get_chat_history(kit_id: str, current_user: User = Depends(get_current_user)):
    messages = await db.chat_messages.find(
        {"kit_id": kit_id, "user_id": current_user.id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return messages

@api_router.post("/generate/study-plan")
async def generate_study_plan(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        content = data.get("content", "")
        kit_id = data.get("kit_id")
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"study_plan_{uuid.uuid4()}",
            system_message="You are an expert study planner. Create a 7-day study schedule with specific daily tasks and time estimates. Return ONLY a JSON array with objects containing 'day', 'topic', and 'suggestions' (array of tasks)."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=f"Create a study plan for:\n\n{content[:500]}")
        response = await chat.send_message(user_message)
        
        try:
            plan_data = json.loads(response)
        except:
            plan_data = [
                {"day": "Day 1", "topic": "Introduction", "suggestions": ["Review main concepts", "Create summary notes"]},
                {"day": "Day 2", "topic": "Deep Dive", "suggestions": ["Study details", "Practice problems"]}
            ]
        
        sessions = []
        for item in plan_data[:7]:
            session = StudySession(
                user_id=current_user.id,
                kit_id=kit_id,
                scheduled_date=item.get("day", ""),
                topic=item.get("topic", ""),
                suggestions=item.get("suggestions", [])
            )
            doc = session.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.study_sessions.insert_one(doc)
            sessions.append(session)
        
        return {"study_plan": sessions}
    except Exception as e:
        logger.error(f"Study plan generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/study-sessions/{kit_id}", response_model=List[StudySession])
async def get_study_sessions(kit_id: str, current_user: User = Depends(get_current_user)):
    sessions = await db.study_sessions.find({"kit_id": kit_id}, {"_id": 0}).to_list(100)
    for session in sessions:
        if isinstance(session.get('created_at'), str):
            session['created_at'] = datetime.fromisoformat(session['created_at'])
    return sessions

@api_router.post("/translate")
async def translate_content(data: dict = Body(...), current_user: User = Depends(get_current_user)):
    try:
        text = data.get("text", "")
        target_language = data.get("language", "es")
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"translate_{uuid.uuid4()}",
            system_message=f"You are a professional translator. Translate the following text to {target_language}. Maintain the original meaning and tone."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=text)
        translation = await chat.send_message(user_message)
        
        return {"translation": translation}
    except Exception as e:
        logger.error(f"Translation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    try:
        audio_data = await file.read()
        
        stt = OpenAISpeechToText(api_key=EMERGENT_LLM_KEY)
        
        from io import BytesIO
        audio_file = BytesIO(audio_data)
        audio_file.name = file.filename or "audio.mp3"
        
        response = await stt.transcribe(
            file=audio_file,
            model="whisper-1",
            response_format="json"
        )
        
        return {"text": response.text}
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/")
async def root():
    return {"message": "EduCrate API is running"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()