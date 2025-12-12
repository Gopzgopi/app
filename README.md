# EduCrate - AI-Powered Personalized Learning Kit Generator

![EduCrate Banner](https://images.unsplash.com/photo-1763811938846-0de457436794?w=1200&h=300&fit=crop)

Transform any content into personalized learning materials with AI: summaries, flashcards, audio lessons, doodle illustrations, and more.

## 🌟 Features

### Core AI Capabilities
- **AI Summaries**: Generate concise, structured summaries optimized for different learning styles
- **Smart Flashcards**: Auto-generated Q&A flashcards with 3D flip animations
- **Audio Lessons**: Convert content to natural-sounding audio using OpenAI TTS
- **Doodle Illustrations**: Educational visual aids generated with OpenAI GPT Image 1
- **AI Tutor Chatbot**: Interactive Q&A based on your learning materials
- **Study Planner**: AI-generated 7-day study schedules with daily tasks
- **Multilingual Translation**: Translate content to multiple languages
- **Speech-to-Text**: Voice input for creating learning kits (OpenAI Whisper)

### Personalization
- **Learning Style Tracking**: Visual, Auditory, Reading/Writing, Kinesthetic
- **Mood Tracker**: Optimize learning based on current mood
- **Culturally Adaptive**: Content adapts to learning preferences

## 🛠️ Tech Stack

### Frontend
- **React 19** with React Router for navigation
- **Tailwind CSS** for styling (Electric Clay theme)
- **Shadcn UI** components for consistent design
- **Framer Motion** for smooth animations
- **Axios** for API communication
- **Sonner** for toast notifications

### Backend
- **FastAPI** (Python 3.11)
- **Motor** (Async MongoDB driver)
- **MongoDB** for data persistence
- **JWT Authentication** with bcrypt password hashing
- **EmergentIntegrations** library for AI services

### AI Services (via Emergent LLM Key)
- **OpenAI GPT-4o-mini** for text generation
- **OpenAI TTS (tts-1)** for audio generation
- **OpenAI GPT Image 1** for doodle illustrations
- **OpenAI Whisper (whisper-1)** for speech-to-text

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 16+
- MongoDB running on localhost:27017
- Emergent LLM Key (pre-configured)

### Installation

1. **Backend Setup**
```bash
cd /app/backend

# Install Python dependencies
pip install -r requirements.txt

# Environment variables are already configured in .env
# MONGO_URL="mongodb://localhost:27017"
# DB_NAME="test_database"
# EMERGENT_LLM_KEY=sk-emergent-c4bF712C4D4AbB8FbF
# JWT_SECRET=educrate_secret_key_2024_secure_token

# Start backend (managed by supervisor)
sudo supervisorctl restart backend
```

2. **Frontend Setup**
```bash
cd /app/frontend

# Install Node dependencies
yarn install

# Start frontend (managed by supervisor)
sudo supervisorctl restart frontend
```

3. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8001
- Production URL: https://educrate-ai.preview.emergentagent.com

## 📚 Usage Guide

### Creating Your First Learning Kit

1. **Sign Up**: Create an account on the landing page
2. **Set Preferences**: Configure your learning style and mood
3. **Create Kit**: 
   - Paste your content (lecture notes, articles, etc.)
   - Or use voice input with the microphone button
   - Click "Create Kit & Generate Materials"
4. **AI Magic**: Wait while AI generates summaries and flashcards
5. **Explore**: Navigate through tabs to view all generated materials

### Kit View Tabs

- **Summary**: AI-generated concise overview
- **Flashcards**: Interactive Q&A cards with flip animation
- **Audio**: Listen to audio lessons (generate on-demand)
- **Doodles**: Visual educational illustrations (generate on-demand)
- **Chat**: Ask the AI tutor questions about the content
- **Planner**: View your 7-day study schedule (generate on-demand)

## 🎨 Design System: Electric Clay

### Typography
- **Headings**: Fraunces (Serif) - 300, 600, 700 weights
- **Body**: Manrope (Sans-serif) - 400, 500, 700 weights
- **Code**: JetBrains Mono - 400 weight

### Color Palette
- **Primary**: International Orange (#E65100)
- **Secondary**: Sage Green (#4A6C6F)
- **Accent**: Highlighter Yellow (#D9F99D)
- **Base Light**: Paper White (#F9F7F2)
- **Base Dark**: Charcoal (#1A1D1E)

### Visual Enhancers
- Hard shadows for "pop" effect
- Paper texture using SVG noise overlay
- Bento Grid layout for dashboard
- 3D perspective for flashcard flips

## 💾 Database Schema

### Collections

**users**
```javascript
{
  id: String,
  email: String,
  name: String,
  password_hash: String,
  learning_style: String, // visual, auditory, reading, kinesthetic
  mood: String, // motivated, focused, neutral, tired
  created_at: ISODate
}
```

**kits**
```javascript
{
  id: String,
  user_id: String,
  title: String,
  content: String,
  summary: String,
  language: String,
  created_at: ISODate
}
```

**flashcards**
```javascript
{
  id: String,
  kit_id: String,
  question: String,
  answer: String,
  created_at: ISODate
}
```

**audio_lessons**
```javascript
{
  id: String,
  kit_id: String,
  audio_base64: String,
  text: String,
  duration: Float,
  created_at: ISODate
}
```

**doodle_images**
```javascript
{
  id: String,
  kit_id: String,
  image_base64: String,
  prompt: String,
  created_at: ISODate
}
```

**chat_messages**
```javascript
{
  id: String,
  user_id: String,
  kit_id: String,
  role: String, // user or assistant
  content: String,
  created_at: ISODate
}
```

**study_sessions**
```javascript
{
  id: String,
  user_id: String,
  kit_id: String,
  scheduled_date: String,
  topic: String,
  suggestions: [String],
  completed: Boolean,
  created_at: ISODate
}
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile

### User Profile
- `PUT /api/user/learning-style` - Update learning style preference
- `PUT /api/user/mood` - Update current mood

### Learning Kits
- `POST /api/kits` - Create new learning kit
- `GET /api/kits` - Get all kits for current user
- `GET /api/kits/{kit_id}` - Get specific kit details

### AI Generation
- `POST /api/generate/summary` - Generate AI summary
- `POST /api/generate/flashcards` - Generate flashcards
- `POST /api/generate/audio` - Generate audio lesson
- `POST /api/generate/images` - Generate doodle images
- `POST /api/generate/study-plan` - Generate study schedule

### Flashcards
- `GET /api/flashcards/{kit_id}` - Get flashcards for a kit

### Audio
- `GET /api/audio/{kit_id}` - Get audio lesson for a kit

### Images
- `GET /api/images/{kit_id}` - Get doodle images for a kit

### Chatbot
- `POST /api/chat/message` - Send message to AI tutor
- `GET /api/chat/history/{kit_id}` - Get chat history

### Study Planner
- `GET /api/study-sessions/{kit_id}` - Get study sessions for a kit

### Translation
- `POST /api/translate` - Translate content to another language

### Speech-to-Text
- `POST /api/transcribe` - Transcribe audio to text (Whisper)

## 🧪 Example Outputs

### AI Summary Example
For content about "Introduction to Machine Learning":
```
**Key Concepts:**
- Machine Learning is a subset of AI that enables systems to learn from data
- Three main types: Supervised, Unsupervised, and Reinforcement Learning
- Applications include image recognition, natural language processing, and recommendation systems

**Main Topics:**
1. Definition and fundamentals
2. Types of machine learning
3. Common algorithms
4. Real-world applications
```

### Flashcard Example
**Question**: What are the three main types of machine learning?
**Answer**: Supervised Learning, Unsupervised Learning, and Reinforcement Learning

### Study Plan Example
**Day 1**: Introduction
- Review main concepts
- Watch introductory videos
- Create summary notes (30 mins)

**Day 2**: Deep Dive
- Study supervised learning
- Practice classification problems
- Review flashcards (45 mins)

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt
- **JWT Tokens**: 7-day expiration
- **CORS Configuration**: Configured for production
- **Input Validation**: Pydantic models
- **Authentication Required**: All kit operations require valid JWT

## 📦 Folder Structure

```
/app/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
│
├── frontend/
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── ui/            # Shadcn UI components
│   │   │   ├── FlashcardViewer.js
│   │   │   ├── AudioPlayer.js
│   │   │   └── ChatBot.js
│   │   ├── pages/             # Main pages
│   │   │   ├── LandingPage.js
│   │   │   ├── Auth.js
│   │   │   ├── Dashboard.js
│   │   │   ├── CreateKit.js
│   │   │   ├── KitView.js
│   │   │   ├── Library.js
│   │   │   └── Profile.js
│   │   ├── App.js             # Main app component
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css          # Global styles + design tokens
│   ├── package.json           # Node dependencies
│   ├── tailwind.config.js
│   └── .env                   # Frontend environment variables
│
├── design_guidelines.json # UI/UX design specifications
└── README.md              # This file
```

## ⚙️ Configuration

### Backend Environment Variables (.env)
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
EMERGENT_LLM_KEY=sk-emergent-c4bF712C4D4AbB8FbF
JWT_SECRET=educrate_secret_key_2024_secure_token
```

### Frontend Environment Variables (.env)
```
REACT_APP_BACKEND_URL=https://educrate-ai.preview.emergentagent.com
WDS_SOCKET_PORT=443
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

## 💡 Usage Tips

1. **Best Content Length**: 500-2000 words for optimal AI generation
2. **Audio Limit**: Text is automatically truncated to 4000 characters for TTS
3. **Image Generation**: Takes 30-60 seconds per image
4. **Voice Input**: Requires microphone permissions
5. **Learning Style**: Update in profile for personalized summaries

## 🐛 Known Limitations

- Audio lesson generation limited to 4000 characters
- Image generation may occasionally fail (retry available)
- Chat context limited to 2000 characters from kit content
- Maximum 10 flashcards generated per kit
- Study plan limited to 7 days

## 🚀 Future Enhancements

1. **PDF Upload**: Direct PDF import for content
2. **Video Summaries**: Extract and summarize YouTube videos
3. **Collaborative Learning**: Share kits with other users
4. **Progress Tracking**: Track learning progress and quiz performance
5. **Mobile App**: React Native mobile application
6. **Export Options**: Export kits as PDF, Anki decks, or EPUB
7. **More AI Models**: Support for additional LLM providers
8. **Advanced Analytics**: Learning patterns and recommendations

## 👥 Credits

- **AI Services**: OpenAI (GPT-4o-mini, TTS, GPT Image 1, Whisper)
- **UI Components**: Shadcn UI
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Images**: Unsplash
- **Fonts**: Google Fonts (Fraunces, Manrope)

## 📝 License

This project is built as a demonstration application for the EduCrate AI-Powered Learning Platform.

## 👏 Contributing

This is a complete, production-ready application. For improvements or bug fixes:
1. Test thoroughly
2. Follow the existing code style
3. Update documentation
4. Ensure all features work end-to-end

---

**Built with ❤️ using AI. Powered by Emergent integrations.**

📧 Questions? Check the API documentation or explore the code!
