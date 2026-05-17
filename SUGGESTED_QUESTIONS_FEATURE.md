# Suggested Questions Feature

## Overview

The chat interface now includes an intelligent **Suggested Questions** feature that dynamically generates relevant questions based on the repository structure.

## Features

### 1. Dynamic Question Generation

The system analyzes the repository structure and generates contextual suggestions:

```typescript
function generateSuggestedQuestions(repoData: FileNode[]): string[] {
  // Scans repository for folders and files
  // Generates 6-10 relevant questions
  // Returns dynamic suggestions
}
```

### 2. Smart Detection

Questions are generated based on what's actually in the repository:

**If repository contains:**
- `src/` folder → "What is inside the src folder?"
- `components/` folder → "Explain the components folder"
- `api/` or `routes/` → "Where is the API?"
- `backend/` or `server/` → "Where is the backend logic?"
- `frontend/` or `client/` → "Where is the frontend code?"
- `.env` file → "Where is the .env file?"

### 3. Always-Available Questions

Some questions are always included:
- "What does this project do?"
- "What technologies are used?"
- "How is the project structured?"
- "How many files are in this project?"
- "How to run this project?"

### 4. Click-to-Send

All suggested questions are clickable buttons that:
- ✅ Auto-fill the input field
- ✅ Automatically send the message
- ✅ Hide after first message (can be toggled back)

## UI Design

### Visual Style

```tsx
<button className="
  px-3 py-2 text-sm
  bg-gradient-to-r from-blue-50 to-indigo-50 
  dark:from-gray-700 dark:to-gray-600
  text-blue-700 dark:text-blue-300
  border border-blue-200 dark:border-gray-600
  rounded-lg
  hover:from-blue-100 hover:to-indigo-100
  hover:shadow-md
  transition-all duration-200
">
  {question}
</button>
```

### Features:
- 🎨 Gradient background (blue to indigo)
- 🌙 Dark mode support
- ✨ Smooth hover effects
- 📱 Responsive wrapping
- ♿ Disabled state when loading

## User Experience

### Initial State (No Messages)

```
┌─────────────────────────────────────┐
│ 💬 Chat with Code                   │
│ Ask questions about this repository │
├─────────────────────────────────────┤
│                                     │
│         💭                          │
│   No messages yet.                  │
│   Start a conversation!             │
│                                     │
├─────────────────────────────────────┤
│ 💡 Try asking:                      │
│                                     │
│ [What does this project do?]        │
│ [What technologies are used?]       │
│ [What is inside the src folder?]    │
│ [Where is the API?]                 │
│ [How is the project structured?]    │
│ [How many files are in this project?]│
│ [How to run this project?]          │
│                                     │
├─────────────────────────────────────┤
│ [Ask about this repo...] [Send 📤]  │
└─────────────────────────────────────┘
```

### After First Message

Suggestions automatically hide but can be toggled:

```
├─────────────────────────────────────┤
│ [Ask about this repo...] [Send 📤]  │
│ 💡 Show suggested questions         │
└─────────────────────────────────────┘
```

## Implementation Details

### State Management

```typescript
const [showSuggestions, setShowSuggestions] = useState(true);

// Hide after first message
setShowSuggestions(false);

// Toggle button
<button onClick={() => setShowSuggestions(!showSuggestions)}>
  {showSuggestions ? '🔽 Hide' : '💡 Show'}
</button>
```

### Dynamic Generation

```typescript
const suggestedQuestions = useMemo(
  () => generateSuggestedQuestions(repoData),
  [repoData]
);
```

Uses `useMemo` to:
- ✅ Generate once per repository
- ✅ Avoid re-computation on re-renders
- ✅ Update when repository changes

### Click Handler

```typescript
const handleSuggestionClick = (question: string) => {
  sendMessage(question);
};
```

Reuses the same `sendMessage` function as manual input.

## Example Scenarios

### Scenario 1: Next.js Project

**Repository contains:**
- `src/` folder
- `components/` folder
- `api/` folder
- `package.json`

**Generated suggestions:**
1. What does this project do?
2. What technologies are used?
3. What is inside the src folder?
4. Explain the components folder
5. Where is the API?
6. How is the project structured?
7. How many files are in this project?
8. How to run this project?

### Scenario 2: Backend API Project

**Repository contains:**
- `server/` folder
- `routes/` folder
- `controllers/` folder
- `.env.example`

**Generated suggestions:**
1. What does this project do?
2. What technologies are used?
3. Where is the backend logic?
4. Where is the API?
5. Where is the .env file?
6. How is the project structured?
7. How many files are in this project?
8. How to run this project?
9. What part handles business logic?

### Scenario 3: Full-Stack Project

**Repository contains:**
- `backend/` folder
- `frontend/` folder
- `src/` folder
- `components/` folder

**Generated suggestions:**
1. What does this project do?
2. What technologies are used?
3. What is inside the src folder?
4. Explain the components folder
5. Where is the backend logic?
6. Where is the frontend code?
7. How is the project structured?
8. How many files are in this project?
9. How to run this project?
10. What part handles business logic?

## Responsive Design

### Desktop View

Questions wrap naturally in rows:

```
[Question 1] [Question 2] [Question 3] [Question 4]
[Question 5] [Question 6] [Question 7]
```

### Mobile View

Questions stack vertically or wrap to fit:

```
[Question 1]
[Question 2]
[Question 3]
[Question 4]
```

CSS handles this automatically with `flex-wrap`:

```tsx
<div className="flex flex-wrap gap-2">
  {suggestedQuestions.map(...)}
</div>
```

## Accessibility

### Keyboard Navigation

- ✅ Tab through suggestions
- ✅ Enter/Space to activate
- ✅ Focus visible on keyboard navigation

### Screen Readers

- ✅ Buttons have descriptive text
- ✅ Disabled state announced
- ✅ Loading state communicated

### Visual Feedback

- ✅ Hover effects
- ✅ Active state
- ✅ Disabled state (opacity 50%)
- ✅ Loading indicator

## Performance

### Optimization

1. **useMemo Hook**
   - Generates suggestions once
   - Only re-computes when `repoData` changes

2. **Conditional Rendering**
   - Only renders when `showSuggestions` is true
   - Reduces DOM nodes after first message

3. **Efficient Scanning**
   - Single pass through repository
   - Uses Set for O(1) lookups

## Customization

### Adding New Question Types

```typescript
// In generateSuggestedQuestions()

// Check for specific folder
if (folderNames.has('docs')) {
  suggestions.push('Where is the documentation?');
}

// Check for specific file
if (fileNames.has('docker-compose.yml')) {
  suggestions.push('How to run with Docker?');
}

// Check for pattern
if (Array.from(folderNames).some(f => f.includes('test'))) {
  suggestions.push('Where are the tests?');
}
```

### Styling Customization

```tsx
// Change colors
className="
  bg-gradient-to-r from-purple-50 to-pink-50
  text-purple-700
  border-purple-200
"

// Change size
className="px-4 py-3 text-base"  // Larger
className="px-2 py-1 text-xs"    // Smaller

// Change shape
className="rounded-full"  // Pills
className="rounded-none"  // Square
```

## Benefits

### 1. Improved Discoverability
Users immediately see what they can ask about.

### 2. Faster Interaction
One click instead of typing full questions.

### 3. Better UX
Reduces cognitive load - no need to think of questions.

### 4. Context-Aware
Questions match the actual repository structure.

### 5. Educational
Shows users the capabilities of the chat system.

## Future Enhancements

### 1. Question Categories

Group suggestions by type:

```
📊 General
- What does this project do?
- What technologies are used?

📁 Structure
- What is inside the src folder?
- Where is the API?

🚀 Setup
- How to run this project?
```

### 2. Smart Ordering

Prioritize based on:
- Most commonly asked questions
- User's previous interactions
- Repository complexity

### 3. Personalization

Remember user preferences:
- Hide certain question types
- Add custom questions
- Reorder suggestions

### 4. Analytics

Track which suggestions are most clicked:
- Improve question generation
- Add more relevant suggestions
- Remove unused ones

### 5. Multi-Language Support

Generate questions in user's language:
- Detect browser language
- Translate suggestions
- Maintain intent mapping

## Testing

### Manual Testing

1. Load repository with `src/` folder
   - ✅ Should show "What is inside the src folder?"

2. Load repository without `src/` folder
   - ✅ Should NOT show src-related question

3. Click a suggestion
   - ✅ Should send message immediately
   - ✅ Should hide suggestions

4. Toggle suggestions after first message
   - ✅ Should show/hide on click

### Automated Testing

```typescript
describe('Suggested Questions', () => {
  it('generates questions based on repo structure', () => {
    const repoData = [{ name: 'src', type: 'dir', ... }];
    const questions = generateSuggestedQuestions(repoData);
    expect(questions).toContain('What is inside the src folder?');
  });
  
  it('limits to 10 suggestions', () => {
    const questions = generateSuggestedQuestions(largeRepo);
    expect(questions.length).toBeLessThanOrEqual(10);
  });
});
```

## Conclusion

The Suggested Questions feature provides:

- ✅ **Dynamic generation** based on repository
- ✅ **One-click interaction** for faster UX
- ✅ **Smart detection** of relevant questions
- ✅ **Clean UI** with gradient buttons
- ✅ **Responsive design** for all devices
- ✅ **Accessibility** support
- ✅ **Performance optimization** with useMemo

This significantly improves the chat experience by making it easier for users to discover what they can ask about the repository.

---

**Made with Bob** 🤖