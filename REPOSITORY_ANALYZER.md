# GitHub Repository Analyzer Feature

## Overview
The GitHub Repository Analyzer feature allows users to input a GitHub repository URL and view its complete file structure in an interactive tree view.

## Features Implemented

### Backend (Node.js/Express/TypeScript)

#### 1. **GitHub Service** (`backend/src/services/githubService.ts`)
- Uses `@octokit/rest` for GitHub API integration
- Parses GitHub repository URLs (supports multiple formats)
- Fetches repository structure with configurable depth
- Builds hierarchical file tree from flat GitHub tree
- Handles rate limiting and authentication
- Provides repository metadata (stars, forks, language, etc.)

**Key Methods:**
- `parseRepoUrl(url)` - Extracts owner and repo from URL
- `getRepositoryStructure(owner, repo, maxDepth)` - Fetches file tree
- `verifyRepository(owner, repo)` - Checks if repo exists
- `getRepositoryInfo(owner, repo)` - Gets repo metadata

**Safety Features:**
- Maximum depth limit (5 levels)
- Maximum file count limit (1000 files)
- Comprehensive error handling for:
  - 404: Repository not found or private
  - 403: Rate limit exceeded
  - 401: Authentication required

#### 2. **API Endpoint** (`backend/src/routes/repository.ts`)
- **POST** `/api/repository/analyze`
- Request body:
  ```json
  {
    "repositoryUrl": "https://github.com/owner/repo",
    "maxDepth": 3
  }
  ```
- Response:
  ```json
  {
    "success": true,
    "data": {
      "owner": "owner",
      "repo": "repo",
      "branch": "main",
      "tree": [...],
      "info": {...}
    }
  }
  ```

#### 3. **Type Definitions** (`backend/src/types/repository.ts`)
- `GitHubRepoUrl` - Parsed URL structure
- `FileNode` - File/directory node structure
- `RepositoryStructure` - Complete repo structure
- `AnalyzeRepoRequest` - API request type
- `AnalyzeRepoResponse` - API response type

### Frontend (Next.js/React/TypeScript/Tailwind CSS)

#### 1. **RepositoryAnalyzer Component** (`frontend/components/RepositoryAnalyzer.tsx`)
Main component that handles:
- Repository URL input with validation
- API communication with backend
- Loading states with spinner animation
- Error handling and display
- Repository information display (stars, forks, language)
- Integration with FileTree component

**Features:**
- Real-time validation
- Responsive design
- Dark mode support
- Loading spinner during analysis
- Error messages with helpful context
- Reset functionality

#### 2. **FileTree Component** (`frontend/components/FileTree.tsx`)
Interactive file tree viewer with:
- Expand/collapse functionality
- Auto-expand first 2 levels
- File type icons (20+ file types supported)
- File size display
- Nested structure visualization
- Smooth animations
- Hover effects

**Supported File Icons:**
- TypeScript/JavaScript (🔷/🟨)
- React (⚛️)
- Python (🐍)
- Java (☕)
- Go (🔵)
- Rust (🦀)
- Config files (⚙️)
- Markdown (📝)
- CSS (🎨)
- And many more...

#### 3. **Type Definitions** (`frontend/types/repository.ts`)
- Mirrors backend types for type safety
- Ensures consistent data structure across stack

### UI/UX Features

1. **Responsive Design**
   - Mobile-friendly layout
   - Adaptive grid system
   - Touch-friendly controls

2. **Dark Mode Support**
   - Automatic theme detection
   - Consistent styling across themes

3. **Loading States**
   - Animated spinner
   - Disabled inputs during loading
   - Clear status messages

4. **Error Handling**
   - User-friendly error messages
   - Specific error types (not found, rate limit, etc.)
   - Visual error indicators

5. **Repository Information Card**
   - Repository name and description
   - Star and fork counts
   - Primary language
   - Default branch
   - Clean, card-based layout

## Installation & Setup

### Backend Setup
```bash
cd backend
npm install
```

Add to `.env`:
```env
GITHUB_TOKEN=your_github_personal_access_token  # Optional but recommended
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Frontend Setup
```bash
cd frontend
npm install
```

Add to `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Running the Application

### Start Backend
```bash
cd backend
npm run dev
```
Server runs on: http://localhost:5000

### Start Frontend
```bash
cd frontend
npm run dev
```
Frontend runs on: http://localhost:3000

## Usage

1. Navigate to http://localhost:3000
2. Enter a GitHub repository URL (e.g., `https://github.com/facebook/react`)
3. Click "🔍 Analyze Repository"
4. View the repository structure in the interactive tree
5. Click folders to expand/collapse
6. See file sizes and types
7. View repository metadata (stars, forks, etc.)

## API Rate Limits

- **Without Token**: 60 requests/hour per IP
- **With Token**: 5,000 requests/hour

To increase rate limits, add a GitHub Personal Access Token to backend `.env`:
```env
GITHUB_TOKEN=ghp_your_token_here
```

## Architecture Highlights

### Clean Architecture
- Separation of concerns (services, routes, types)
- Reusable components
- Type-safe throughout the stack

### Error Handling
- Comprehensive error catching
- User-friendly error messages
- Graceful degradation

### Performance
- Configurable depth limits
- File count limits
- Efficient tree building algorithm
- Lazy loading of tree nodes (expand on demand)

### Security
- Rate limiting on API endpoints
- CORS configuration
- Helmet security headers
- Input validation

## Future Enhancements

Potential improvements:
- [ ] Search within file tree
- [ ] File content preview
- [ ] Download repository as ZIP
- [ ] Compare two repositories
- [ ] Repository statistics dashboard
- [ ] Code language breakdown
- [ ] Commit history integration
- [ ] Branch selection
- [ ] Private repository support with OAuth

## Testing

### Test with Public Repositories
Try these popular repositories:
- `https://github.com/facebook/react`
- `https://github.com/microsoft/vscode`
- `https://github.com/vercel/next.js`
- `https://github.com/nodejs/node`

### Error Testing
- Invalid URL: `https://github.com/invalid/repo123456789`
- Private repo (without token): `https://github.com/private/repo`
- Malformed URL: `not-a-url`

## Troubleshooting

### Backend Issues
- **Port already in use**: Change PORT in `.env`
- **Rate limit exceeded**: Add GITHUB_TOKEN to `.env`
- **CORS errors**: Check FRONTEND_URL in backend `.env`

### Frontend Issues
- **API connection failed**: Verify backend is running
- **Environment variables not loaded**: Restart dev server after changing `.env.local`

## Technology Stack

**Backend:**
- Node.js
- Express.js
- TypeScript
- @octokit/rest (GitHub API)
- Helmet (Security)
- CORS
- Morgan (Logging)

**Frontend:**
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Modern React Hooks

## File Structure

```
backend/
├── src/
│   ├── services/
│   │   └── githubService.ts      # GitHub API integration
│   ├── routes/
│   │   └── repository.ts         # Repository endpoints
│   ├── types/
│   │   └── repository.ts         # Type definitions
│   └── server.ts                 # Express server

frontend/
├── components/
│   ├── FileTree.tsx              # File tree component
│   └── RepositoryAnalyzer.tsx    # Main analyzer component
├── types/
│   └── repository.ts             # Type definitions
└── app/
    └── page.tsx                  # Main page
```

## Contributing

When contributing to this feature:
1. Maintain type safety
2. Follow existing code style
3. Add error handling
4. Update documentation
5. Test with various repositories

---

**Made with Bob** 🤖