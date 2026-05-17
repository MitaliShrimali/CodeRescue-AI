'use client';

import { useState, useMemo } from 'react';
import { FileNode } from '@/types/repository';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AnalysisData {
  projectType: string;
  languages: string[];
  totalFiles: number;
  fileTypeCounts: { [key: string]: number };
  folders: string[];
  insights: string[];
}

interface ChatWithCodeProps {
  repoData: FileNode[];
  analysisData: AnalysisData | null;
}

// Generate dynamic suggested questions based on repository structure
function generateSuggestedQuestions(repoData: FileNode[]): string[] {
  const suggestions: string[] = [];
  const folderNames = new Set<string>();
  const fileNames = new Set<string>();
  
  // Scan repository for folders and files
  function scan(items: FileNode[]) {
    items.forEach(item => {
      if (item.type === 'dir') {
        folderNames.add(item.name.toLowerCase());
      } else {
        fileNames.add(item.name.toLowerCase());
      }
      if (item.children) {
        scan(item.children);
      }
    });
  }
  
  scan(repoData);
  
  // Always include general questions
  suggestions.push('What does this project do?');
  suggestions.push('What technologies are used?');
  
  // Dynamic folder-based questions
  if (folderNames.has('src')) {
    suggestions.push('What is inside the src folder?');
  }
  if (folderNames.has('components')) {
    suggestions.push('Explain the components folder');
  }
  if (folderNames.has('api') || folderNames.has('routes')) {
    suggestions.push('Where is the API?');
  }
  if (folderNames.has('backend') || folderNames.has('server')) {
    suggestions.push('Where is the backend logic?');
  }
  if (folderNames.has('frontend') || folderNames.has('client')) {
    suggestions.push('Where is the frontend code?');
  }
  
  // File-based questions
  if (fileNames.has('.env') || fileNames.has('.env.example')) {
    suggestions.push('Where is the .env file?');
  }
  
  // Structure and stats questions
  suggestions.push('How is the project structured?');
  suggestions.push('How many files are in this project?');
  
  // Setup questions
  suggestions.push('How to run this project?');
  
  // Advanced questions
  if (folderNames.has('api') || folderNames.has('routes') || folderNames.has('controllers')) {
    suggestions.push('What part handles business logic?');
  }
  
  // Limit to 10 suggestions
  return suggestions.slice(0, 10);
}

export function ChatWithCode({ repoData, analysisData }: ChatWithCodeProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  // Generate dynamic suggestions based on repo data
  const suggestedQuestions = useMemo(() => generateSuggestedQuestions(repoData), [repoData]);

  const sendMessage = async (question: string) => {
    if (!question.trim() || isLoading) return;

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: question.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      // Call backend API with analysis data
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question.trim(),
          repoData,
          analysisData, // Include analysis data
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to get response');
      }

      // Add AI response
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        text: data.answer,
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      // Add error message to chat
      const errorMessage: Message = {
        id: `ai-${Date.now()}`,
        text: `❌ Error: ${err.message || 'Failed to get response. Please try again.'}`,
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendMessage(inputValue);
  };

  const handleSuggestionClick = (question: string) => {
    sendMessage(question);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          💬 Chat with Code
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Ask questions about this repository
        </p>
      </div>

      {/* Chat Messages Area */}
      <div className="p-4 h-[400px] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-2">💭</div>
              <p className="text-sm">No messages yet. Start a conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-[80%] rounded-lg p-3 shadow-sm
                  ${message.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }
                `}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg flex-shrink-0">
                    {message.sender === 'user' ? '👤' : '🤖'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm whitespace-pre-wrap break-words">
                      {message.text}
                    </p>
                    <p
                      className={`
                        text-xs mt-1
                        ${message.sender === 'user'
                          ? 'text-blue-200'
                          : 'text-gray-500 dark:text-gray-400'
                        }
                      `}
                    >
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-lg p-3 bg-gray-100 dark:bg-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-lg">🤖</span>
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      {showSuggestions && (
        <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700 animate-fadeIn">
          <div className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                💡 Try asking:
              </h4>
              <button
                onClick={() => setShowSuggestions(false)}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                ❌ Hide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(question)}
                  disabled={isLoading}
                  className="
                    px-3 py-2 text-sm
                    bg-gradient-to-r from-blue-50 to-indigo-50
                    dark:from-gray-700 dark:to-gray-600
                    text-blue-700 dark:text-blue-300
                    border border-blue-200 dark:border-gray-600
                    rounded-lg
                    hover:from-blue-100 hover:to-indigo-100
                    dark:hover:from-gray-600 dark:hover:to-gray-500
                    hover:border-blue-300 dark:hover:border-gray-500
                    hover:shadow-md
                    transition-all duration-200
                    disabled:opacity-50 disabled:cursor-not-allowed
                    font-medium
                  "
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about this repo..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-md flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </>
            ) : (
              <>
                <span>Send</span>
                <span>📤</span>
              </>
            )}
          </button>
        </form>
        
        {/* Show suggestions toggle */}
        {!showSuggestions && (
          <button
            onClick={() => setShowSuggestions(true)}
            className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors flex items-center gap-1"
          >
            💡 Show Suggested Questions
          </button>
        )}
      </div>
    </div>
  );
}

// Made with Bob