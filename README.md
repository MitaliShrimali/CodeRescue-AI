# CodeRescue AI

An AI-powered developer assistant that helps you analyze GitHub repositories, understand code structure, chat with your codebase, fix code issues, and generate documentation automatically.

## 🚀 Features

- **✅ Repository Analysis**: Deep analysis of GitHub repositories with interactive file tree viewer
- **Code Explanation**: Understand complex code structures and patterns
- **Interactive Chat**: Ask questions about your codebase and get intelligent answers
- **Code Fixing**: AI-powered suggestions and fixes for code issues
- **Documentation Generation**: Automatic generation of comprehensive documentation

### ✨ New: GitHub Repository Analyzer

The repository analyzer feature is now fully implemented! You can:
- 🔍 Analyze any public GitHub repository
- 📁 View complete file structure in an interactive tree
- 📊 See repository metadata (stars, forks, language)
- 🎨 Expand/collapse folders with smooth animations
- 🌓 Full dark mode support
- 📱 Responsive design for all devices

[📖 View detailed documentation](./REPOSITORY_ANALYZER.md)

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**

### Backend
- **Node.js**
- **Express.js**
- **TypeScript**
- **RESTful API**

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn** or **pnpm**
- **Git**

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd coderescue-ai
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env and add your API keys
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000

# Run development server
npm run dev
```

The backend API will be available at `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000

# Run development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📁 Project Structure

```
coderescue-ai/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── server.ts       # Entry point
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/               # Next.js frontend
│   ├── app/               # App router pages
│   │   ├── layout.tsx     # Root layout
│   │   ├── page.tsx       # Home page
│   │   └── globals.css    # Global styles
│   ├── public/            # Static assets
│   ├── .env.example
│   ├── .gitignore
│   ├── next.config.ts
│   ├── package.json
│   ├── postcss.config.mjs
│   └── tsconfig.json
│
└── README.md              # This file
```

## 🔧 Available Scripts

### Backend

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npm run format   # Format code with Prettier
```

### Frontend

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 🌐 API Endpoints

### Health Check
- `GET /health` - Server health status
- `GET /api/health` - API health status

### Repository (✅ Implemented)
- `POST /api/repository/analyze` - Analyze a GitHub repository and get file structure
  - Request: `{ "repositoryUrl": "https://github.com/owner/repo", "maxDepth": 3 }`
  - Response: Repository structure with file tree and metadata
- `GET /api/repository/:repoId/structure` - Get repository structure (Coming soon)
- `GET /api/repository/:repoId/docs` - Get repository documentation (Coming soon)

### Chat (Coming soon)
- `POST /api/chat` - Chat with codebase
- `GET /api/chat/history/:conversationId` - Get conversation history

## 🔐 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# GitHub Token (Optional but recommended for higher rate limits)
# Get token from: https://github.com/settings/tokens
GITHUB_TOKEN=your_github_personal_access_token

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NODE_ENV=development
```

## 🚧 Development

### Adding New Features

1. **Backend**: Add routes in `backend/src/routes/`, controllers in `backend/src/controllers/`, and services in `backend/src/services/`
2. **Frontend**: Add pages in `frontend/app/`, components in a new `frontend/components/` directory

### Code Style

- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write meaningful commit messages

## 📝 TODO

- [x] ✅ Implement GitHub API integration
- [x] ✅ Create repository analyzer with file tree viewer
- [x] ✅ Add loading states and error handling
- [x] ✅ Implement responsive UI with dark mode
- [ ] Integrate AI/LLM API (OpenAI, Anthropic, etc.)
- [ ] Add authentication and user management
- [ ] Implement database for storing analysis results
- [ ] Add real-time chat functionality
- [ ] Add file content preview
- [ ] Implement code search within repositories
- [ ] Create comprehensive test suite
- [ ] Add CI/CD pipeline
- [ ] Deploy to production

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

Your Name - Initial work

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Express.js for the robust backend framework
- All contributors and supporters