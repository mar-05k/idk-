from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Initialize Claude AI
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: Optional[str] = None
    age: Optional[int] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None

class MoodEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    mood_score: int  # 1-10 scale
    emotions: List[str] = []
    notes: Optional[str] = None
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).date().isoformat())
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodEntryCreate(BaseModel):
    user_id: Optional[str] = None
    mood_score: int
    emotions: List[str] = []
    notes: Optional[str] = None

class JournalEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    title: Optional[str] = None
    content: str
    is_private: bool = True
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).date().isoformat())
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JournalEntryCreate(BaseModel):
    user_id: Optional[str] = None
    title: Optional[str] = None
    content: str
    is_private: bool = True

class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: Optional[str] = None
    session_id: str
    message: str
    response: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    user_id: Optional[str] = None
    session_id: str
    message: str

class CommunityPost(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    anonymous_name: str  # e.g., "Anonymous Bear", "Hopeful Star"
    content: str
    tags: List[str] = []
    likes: int = 0
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_flagged: bool = False

class CommunityPostCreate(BaseModel):
    user_id: str
    anonymous_name: str
    content: str
    tags: List[str] = []

# Crisis Support Data
CRISIS_SUPPORT_NUMBERS = {
    "global": {
        "name": "International Crisis Helplines",
        "numbers": [
            {"country": "USA", "name": "National Suicide Prevention Lifeline", "number": "988"},
            {"country": "USA", "name": "Crisis Text Line", "number": "Text HOME to 741741"},
            {"country": "UK", "name": "Samaritans", "number": "116 123"},
            {"country": "Canada", "name": "Talk Suicide Canada", "number": "1-833-456-4566"},
            {"country": "Australia", "name": "Lifeline", "number": "13 11 14"},
            {"country": "India", "name": "AASRA", "number": "+91-22-27546669"},
            {"country": "Germany", "name": "Telefonseelsorge", "number": "0800 111 0 111"},
            {"country": "France", "name": "SOS Amitié", "number": "09 72 39 40 50"},
            {"country": "Japan", "name": "TELL", "number": "03-5774-0992"},
            {"country": "Brazil", "name": "CVV", "number": "188"},
        ]
    }
}

# Educational Resources
EDUCATIONAL_RESOURCES = [
    {
        "id": "1",
        "title": "Understanding Anxiety",
        "content": "Anxiety is a normal response to stress, but when it becomes overwhelming...",
        "category": "anxiety",
        "tags": ["anxiety", "stress", "coping"]
    },
    {
        "id": "2", 
        "title": "Depression in Teens",
        "content": "Depression affects millions of teenagers worldwide...",
        "category": "depression",
        "tags": ["depression", "mood", "help"]
    },
    {
        "id": "3",
        "title": "Mindfulness Basics",
        "content": "Mindfulness is the practice of being present in the moment...",
        "category": "mindfulness",
        "tags": ["mindfulness", "meditation", "wellness"]
    }
]

# Coping Strategies
COPING_STRATEGIES = [
    {
        "id": "1",
        "title": "Deep Breathing Exercise",
        "description": "Simple breathing technique to reduce anxiety",
        "steps": [
            "Sit comfortably and close your eyes",
            "Breathe in slowly through your nose for 4 counts",
            "Hold your breath for 4 counts",
            "Exhale slowly through your mouth for 6 counts",
            "Repeat 5-10 times"
        ],
        "category": "anxiety"
    },
    {
        "id": "2",
        "title": "5-4-3-2-1 Grounding Technique",
        "description": "Help yourself stay present during overwhelming moments",
        "steps": [
            "Name 5 things you can see",
            "Name 4 things you can touch",
            "Name 3 things you can hear",
            "Name 2 things you can smell",
            "Name 1 thing you can taste"
        ],
        "category": "anxiety"
    },
    {
        "id": "3",
        "title": "Progressive Muscle Relaxation",
        "description": "Reduce physical tension and stress",
        "steps": [
            "Start with your toes and tense them for 5 seconds",
            "Release and relax for 10 seconds",
            "Move up to your calves and repeat",
            "Continue through all muscle groups",
            "End with your face and scalp"
        ],
        "category": "stress"
    }
]

# Routes
@api_router.get("/")
async def root():
    return {"message": "Mental Health Support API"}

# User routes
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    return user

# Mood tracking routes
@api_router.post("/mood", response_model=MoodEntry)
async def create_mood_entry(mood_data: MoodEntryCreate):
    mood_entry = MoodEntry(**mood_data.dict())
    mood_dict = mood_entry.dict()
    mood_dict['date'] = mood_entry.date
    mood_dict['timestamp'] = mood_entry.timestamp.isoformat()
    await db.mood_entries.insert_one(mood_dict)
    return mood_entry

@api_router.get("/mood", response_model=List[MoodEntry])
async def get_mood_entries(user_id: Optional[str] = None, limit: int = 30):
    query = {"user_id": user_id} if user_id else {}
    mood_entries = await db.mood_entries.find(query).sort("timestamp", -1).to_list(limit)
    return [MoodEntry(**entry) for entry in mood_entries]

# Journal routes
@api_router.post("/journal", response_model=JournalEntry)
async def create_journal_entry(journal_data: JournalEntryCreate):
    journal_entry = JournalEntry(**journal_data.dict())
    journal_dict = journal_entry.dict()
    journal_dict['date'] = journal_entry.date
    journal_dict['timestamp'] = journal_entry.timestamp.isoformat()
    await db.journal_entries.insert_one(journal_dict)
    return journal_entry

@api_router.get("/journal", response_model=List[JournalEntry])
async def get_journal_entries(user_id: Optional[str] = None, limit: int = 20):
    query = {"user_id": user_id} if user_id else {}
    journal_entries = await db.journal_entries.find(query).sort("timestamp", -1).to_list(limit)
    return [JournalEntry(**entry) for entry in journal_entries]

# AI Chat routes
@api_router.post("/chat", response_model=ChatMessage)
async def chat_with_ai(chat_request: ChatRequest):
    try:
        # Initialize Claude with mental health focused system message
        system_message = """You are Claude, a compassionate AI assistant specializing in mental health support for adolescents. 

Key guidelines:
- Be empathetic, understanding, and non-judgmental
- Use age-appropriate language for teenagers
- Always prioritize safety - if someone mentions self-harm or suicide, encourage them to seek immediate help
- Provide emotional validation while offering practical coping strategies
- Never provide medical diagnoses or replace professional therapy
- Encourage healthy habits, mindfulness, and professional help when needed
- Be supportive but also help users develop independence and resilience

You are here to listen, support, and guide young people through their mental health journey."""

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=chat_request.session_id,
            system_message=system_message
        ).with_model("anthropic", "claude-3-7-sonnet-20250219")
        
        user_message = UserMessage(text=chat_request.message)
        response = await chat.send_message(user_message)
        
        # Store chat in database
        chat_message = ChatMessage(
            user_id=chat_request.user_id,
            session_id=chat_request.session_id,
            message=chat_request.message,
            response=response
        )
        
        chat_dict = chat_message.dict()
        chat_dict['timestamp'] = chat_message.timestamp.isoformat()
        await db.chat_messages.insert_one(chat_dict)
        
        return chat_message
        
    except Exception as e:
        logging.error(f"Error in AI chat: {str(e)}")
        raise HTTPException(status_code=500, detail="AI chat service unavailable")

# Crisis support routes
@api_router.get("/crisis-support")
async def get_crisis_support():
    return CRISIS_SUPPORT_NUMBERS

# Educational resources routes
@api_router.get("/resources")
async def get_educational_resources():
    return EDUCATIONAL_RESOURCES

@api_router.get("/resources/{category}")
async def get_resources_by_category(category: str):
    filtered = [r for r in EDUCATIONAL_RESOURCES if r.get("category") == category]
    return filtered

# Coping strategies routes
@api_router.get("/coping-strategies")
async def get_coping_strategies():
    return COPING_STRATEGIES

@api_router.get("/coping-strategies/{category}")
async def get_coping_strategies_by_category(category: str):
    filtered = [s for s in COPING_STRATEGIES if s.get("category") == category]
    return filtered

# Community routes
@api_router.post("/community", response_model=CommunityPost)
async def create_community_post(post_data: CommunityPostCreate):
    # Check content for appropriateness (basic filtering)
    flagged_words = ["suicide", "self-harm", "kill myself"]
    is_flagged = any(word in post_data.content.lower() for word in flagged_words)
    
    post = CommunityPost(**post_data.dict(), is_flagged=is_flagged)
    post_dict = post.dict()
    post_dict['timestamp'] = post.timestamp.isoformat()
    await db.community_posts.insert_one(post_dict)
    return post

@api_router.get("/community", response_model=List[CommunityPost])
async def get_community_posts(limit: int = 20, tags: Optional[str] = None):
    query = {"is_flagged": False}  # Only show non-flagged posts
    if tags:
        tag_list = tags.split(",")
        query["tags"] = {"$in": tag_list}
    
    posts = await db.community_posts.find(query).sort("timestamp", -1).to_list(limit)
    return [CommunityPost(**post) for post in posts]

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()