# CodeRescue AI - Quick Start Guide

## ✅ Project Setup Complete!

Your full-stack CodeRescue AI application has been successfully initialized with:
- ✅ Backend API (Express + TypeScript)
- ✅ Frontend (Next.js 16 + React 19 + Tailwind CSS)
- ✅ GitHub Repository Analyzer (Fully Implemented!)
- ✅ Clean folder structure
- ✅ Environment configuration
- ✅ Both projects verified and built successfully

## 🚀 Running the Application

### Option 1: Run Both Servers Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on: `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on: `http://localhost:3000`

### Option 2: Quick Commands

**Backend:**
```bash
# Development
cd backend && npm run dev

# Production build
cd backend && npm run build && npm start
```

**Frontend:**
```bash
# Development
cd frontend && npm run dev

# Production build
cd frontend && npm run build && npm start
```

## 📡 API Endpoints

Once the backend is running, you can test these endpoints:

- **Health Check:** `GET http://localhost:5000/health`
- **API Root:** `GET http://localhost:5000/api`
- **API Health:** `GET http://localhost:5000/api/health`
- **✅ Repository Analysis:** `POST http://localhost:5000/api/repository/analyze`
- **Chat (Coming Soon):** `POST http://localhost:5000/api/chat`

### Try the Repository Analyzer!

Test the new feature with curl:
```bash
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"repositoryUrl": "https://github.com/facebook/react", "maxDepth": 3}'
```

Or use the web interface at `http://localhost:3000` and enter any GitHub repository URL!

## 🧪 Testing the Setup

### Test Backend
```bash
# In a new terminal
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-05-16T10:58:00.000Z",
  "uptime": 1.234
}
```

### Test Frontend
Open your browser and navigate to: `http://localhost:3000`

You should see the CodeRescue AI landing page with:
- Project title and description
- **✨ Repository Analyzer** - Input field to analyze GitHub repositories
- Interactive file tree viewer with expand/collapse
- Feature cards (Analyze Repos, Chat with Code, Fix Issues, Generate Docs)

**Try it now:**
1. Enter a GitHub URL (e.g., `https://github.com/vercel/next.js`)
2. Click "🔍 Analyze Repository"
3. Explore the interactive file tree!

## 📁 Project Structure Overview

```
coderescue-ai/
├── backend/              # Express API
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── middleware/  # Express middleware
│   │   ├── services/    # Business logic (to be implemented)
│   │   └── server.ts    # Entry point
│   └── .env             # Environment variables
│
├── frontend/            # Next.js app
│   ├── app/
│   │   ├── page.tsx    # Home page
│   │   └── layout.tsx  # Root layout
│   └── .env.local      # Environment variables
│
└── README.md           # Full documentation
```

## 🔧 Next Steps

1. **✅ GitHub Integration (DONE!):**
   - ✅ GitHub API integration implemented
   - ✅ Repository analyzer with file tree viewer
   - 💡 Optional: Add GitHub token to `backend/.env` for higher rate limits
     ```env
     GITHUB_TOKEN=your_github_personal_access_token
     ```

2. **Add AI Integration:**
   - Add OpenAI/Anthropic API keys to `backend/.env`
   - Implement AI service in `backend/src/services/`
   - Connect AI to repository analysis

3. **Database Setup:**
   - Choose a database (PostgreSQL, MongoDB, etc.)
   - Add connection string to `.env`
   - Create models and migrations
   - Store analysis results

4. **Frontend Development:**
   - ✅ Repository analysis page (DONE!)
   - Build chat interface
   - Add authentication UI
   - Add file content preview

5. **Testing:**
   - Add unit tests
   - Add integration tests
   - Set up CI/CD pipeline

## 📚 Documentation

For detailed documentation, see:
- [README.md](./README.md) - Complete project documentation
- [REPOSITORY_ANALYZER.md](./REPOSITORY_ANALYZER.md) - **Repository Analyzer Feature Guide**
- [Backend Routes](./backend/src/routes/) - API endpoint implementations
- [Frontend Pages](./frontend/app/) - Next.js pages

## 🐛 Troubleshooting

**Port already in use:**
```bash
# Change PORT in backend/.env
PORT=5001
```

**Module not found errors:**
```bash
# Reinstall dependencies
cd backend && npm install
cd frontend && npm install
```

**Build errors:**
```bash
# Clean and rebuild
cd backend && rm -rf dist node_modules && npm install && npm run build
cd frontend && rm -rf .next node_modules && npm install && npm run build
```

## 🎉 You're Ready!

Your CodeRescue AI project is now set up and ready for development. Start building amazing features!