# Testing Guide - GitHub Repository Analyzer

## ✅ Pre-flight Checks

### 1. Verify Dependencies
```bash
# Backend
cd backend
npm list @octokit/rest
# Should show: @octokit/rest@20.x.x

# Frontend
cd frontend
npm list next react
# Should show: next@16.2.6, react@19.2.4
```

### 2. Verify TypeScript Compilation
```bash
# Backend
cd backend
npx tsc --noEmit
# Should complete with no errors

# Frontend
cd frontend
npx tsc --noEmit
# Should complete with no errors
```

### 3. Verify Builds
```bash
# Backend
cd backend
npm run build
# Should create dist/ folder

# Frontend
cd frontend
npm run build
# Should create .next/ folder
```

## 🚀 Running the Application

### Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Expected output:
```
🚀 Server running on port 5000
📝 Environment: development
🔗 API: http://localhost:5000/api
```

### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
Expected output:
```
▲ Next.js 16.2.6
- Local:        http://localhost:3000
```

## 🧪 Testing Methods

### Method 1: Web Interface (Recommended)

1. Open browser: http://localhost:3000
2. You should see:
   - CodeRescue AI title
   - Repository Analyzer input field
   - Feature cards below

3. Test with a public repository:
   - Enter: `https://github.com/facebook/react`
   - Click "🔍 Analyze Repository"
   - Wait for loading (spinner should appear)
   - Verify results:
     - ✅ Repository info card appears (stars, forks, language)
     - ✅ File tree appears with folders and files
     - ✅ Click folders to expand/collapse
     - ✅ See file icons and sizes

4. Test error handling:
   - Enter invalid URL: `not-a-url`
   - Should show error message
   - Enter non-existent repo: `https://github.com/invalid/repo123456789`
   - Should show "Repository not found" error

### Method 2: API Testing with curl

Test the backend API directly:

```bash
# Test 1: Valid repository
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"repositoryUrl": "https://github.com/vercel/next.js", "maxDepth": 2}'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "owner": "vercel",
    "repo": "next.js",
    "branch": "canary",
    "tree": [...],
    "info": {
      "name": "next.js",
      "stars": 120000,
      ...
    }
  }
}
```

```bash
# Test 2: Invalid URL
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"repositoryUrl": "not-a-url"}'
```

Expected response:
```json
{
  "success": false,
  "error": "Invalid GitHub repository URL format"
}
```

```bash
# Test 3: Non-existent repository
curl -X POST http://localhost:5000/api/repository/analyze \
  -H "Content-Type: application/json" \
  -d '{"repositoryUrl": "https://github.com/invalid/repo123456789"}'
```

Expected response:
```json
{
  "success": false,
  "error": "Repository not found or is private"
}
```

### Method 3: Node.js Test Script

Run the included test script:

```bash
# Make sure backend is running first!
node test-api.js
```

Expected output:
```
🧪 Testing Repository Analyzer API...
📡 Sending request to: http://localhost:5000/api/repository/analyze
📦 Repository URL: https://github.com/vercel/next.js
⏳ Please wait...

✅ API Test PASSED!
📊 Repository Info:
  - Owner: vercel
  - Repo: next.js
  - Branch: canary
  - Root Items: 25
...
```

## 🎯 Test Cases

### ✅ Positive Test Cases

| Test Case | Input | Expected Result |
|-----------|-------|-----------------|
| Valid public repo | `https://github.com/facebook/react` | Success, shows file tree |
| Different URL format | `https://github.com/microsoft/vscode.git` | Success, handles .git extension |
| Small repository | `https://github.com/sindresorhus/is` | Success, fast response |
| Large repository | `https://github.com/nodejs/node` | Success, respects depth limit |

### ❌ Negative Test Cases

| Test Case | Input | Expected Error |
|-----------|-------|----------------|
| Invalid URL | `not-a-url` | "Invalid GitHub repository URL format" |
| Non-GitHub URL | `https://gitlab.com/user/repo` | "Only GitHub repositories are supported" |
| Non-existent repo | `https://github.com/invalid/repo123456789` | "Repository not found or is private" |
| Empty URL | `` | "Repository URL is required" |
| Private repo (no token) | `https://github.com/private/repo` | "Repository not found or is private" |

### 🎨 UI/UX Test Cases

| Feature | Test | Expected Behavior |
|---------|------|-------------------|
| Loading state | Click analyze | Spinner appears, button disabled |
| Error display | Invalid URL | Red error box with message |
| File tree | Click folder | Expands/collapses smoothly |
| File icons | View tree | Correct icons for file types |
| Dark mode | Toggle theme | All components adapt |
| Responsive | Resize window | Layout adjusts properly |
| Reset button | After analysis | Clears results, enables new input |

## 🔍 Verification Checklist

- [ ] Backend compiles without TypeScript errors
- [ ] Frontend compiles without TypeScript errors
- [ ] Backend builds successfully (`npm run build`)
- [ ] Frontend builds successfully (`npm run build`)
- [ ] Backend server starts on port 5000
- [ ] Frontend server starts on port 3000
- [ ] Health endpoint responds: `GET /health`
- [ ] API endpoint responds: `POST /api/repository/analyze`
- [ ] Web interface loads correctly
- [ ] Can analyze a public repository
- [ ] File tree displays correctly
- [ ] Folders expand/collapse
- [ ] File icons show correctly
- [ ] Repository info displays (stars, forks, etc.)
- [ ] Loading spinner appears during analysis
- [ ] Error messages display for invalid input
- [ ] Reset button works
- [ ] Dark mode works
- [ ] Responsive design works on mobile

## 🐛 Common Issues & Solutions

### Issue: "Port 5000 already in use"
**Solution:** Change PORT in `backend/.env` to 5001 or another available port

### Issue: "Cannot connect to backend"
**Solution:** 
1. Verify backend is running
2. Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
3. Check CORS settings in `backend/src/server.ts`

### Issue: "Rate limit exceeded"
**Solution:** Add GitHub token to `backend/.env`:
```env
GITHUB_TOKEN=ghp_your_token_here
```

### Issue: "Module not found"
**Solution:** Reinstall dependencies:
```bash
cd backend && npm install
cd frontend && npm install
```

### Issue: "TypeScript errors"
**Solution:** Check that all imports use correct paths and extensions (.js for backend)

## 📊 Performance Benchmarks

Expected performance metrics:

| Repository Size | Analysis Time | File Count |
|----------------|---------------|------------|
| Small (<100 files) | 1-2 seconds | All files |
| Medium (100-500 files) | 2-4 seconds | Limited by depth |
| Large (>500 files) | 3-5 seconds | Limited by depth & max files |

## 🎓 Testing Best Practices

1. **Always test with backend running first**
2. **Test with various repository sizes**
3. **Test error cases to verify error handling**
4. **Test UI interactions (expand/collapse)**
5. **Test on different browsers**
6. **Test responsive design on mobile**
7. **Monitor console for errors**
8. **Check network tab for API calls**

## 📝 Test Report Template

```markdown
## Test Report - [Date]

### Environment
- Backend: Running ✅ / Not Running ❌
- Frontend: Running ✅ / Not Running ❌
- Node Version: [version]
- Browser: [browser name & version]

### Test Results
- [ ] Backend compilation
- [ ] Frontend compilation
- [ ] API endpoint
- [ ] Web interface
- [ ] File tree display
- [ ] Error handling
- [ ] UI/UX features

### Issues Found
1. [Issue description]
2. [Issue description]

### Notes
[Any additional observations]
```

## 🚀 Ready for Production?

Before deploying, ensure:
- [ ] All tests pass
- [ ] No console errors
- [ ] Error handling works
- [ ] Loading states work
- [ ] Performance is acceptable
- [ ] Security headers configured
- [ ] Rate limiting configured
- [ ] Environment variables set
- [ ] Documentation complete

---

**Made with Bob** 🤖