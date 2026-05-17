'use client';

import { useState } from 'react';
import { FileTree } from './FileTree';
import { ChatWithCode } from './ChatWithCode';
import { BobAnalysis } from './BobAnalysis';
import { AnalyzeRepoResponse, RepositoryStructure } from '@/types/repository';
import { BobAnalyzeResponse } from '@/types/bobAnalysis';

interface AnalysisData {
  projectType: string;
  languages: string[];
  totalFiles: number;
  fileTypeCounts: { [key: string]: number };
  folders: string[];
  insights: string[];
}

export function RepositoryAnalyzer() {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [bobLoading, setBobLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repoData, setRepoData] = useState<RepositoryStructure | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [bobAnalysis, setBobAnalysis] = useState<BobAnalyzeResponse | null>(null);

  const analyzeRepository = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!repoUrl.trim()) {
      setError('Please enter a repository URL');
      return;
    }

    setLoading(true);
    setError(null);
    setRepoData(null);
    setAnalysisData(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      // Step 1: Get repository structure
      const repoResponse = await fetch(`${apiUrl}/api/repository/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repositoryUrl: repoUrl,
          maxDepth: 4,
        }),
      });

      const repoResponseData: AnalyzeRepoResponse = await repoResponse.json();

      if (!repoResponse.ok || !repoResponseData.success) {
        throw new Error(repoResponseData.error || 'Failed to analyze repository');
      }

      if (repoResponseData.data) {
        setRepoData(repoResponseData.data);
        
        // Step 2: Analyze the file tree
        const analysisResponse = await fetch(`${apiUrl}/api/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fileTree: repoResponseData.data.tree,
          }),
        });

        if (analysisResponse.ok) {
          const analysis = await analysisResponse.json();
          setAnalysisData(analysis);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while analyzing the repository');
    } finally {
      setLoading(false);
    }
  };

  const analyzeWithBob = async () => {
    if (!repoData) return;

    setBobLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      
      const response = await fetch(`${apiUrl}/api/bob/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileTree: repoData.tree,
          stats: analysisData ? {
            totalFiles: analysisData.totalFiles,
            totalDirs: analysisData.folders.length,
            languages: analysisData.languages,
            projectType: analysisData.projectType,
          } : undefined,
          options: {
            depth: 'detailed',
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze with Bob AI');
      }

      const bobData: BobAnalyzeResponse = await response.json();
      setBobAnalysis(bobData);

    } catch (err: any) {
      setError(err.message || 'An error occurred during Bob AI analysis');
    } finally {
      setBobLoading(false);
    }
  };

  const handleReset = () => {
    setRepoUrl('');
    setRepoData(null);
    setAnalysisData(null);
    setBobAnalysis(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Input Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Analyze GitHub Repository
        </h2>
        
        <form onSubmit={analyzeRepository} className="space-y-4">
          <div>
            <label htmlFor="repoUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Repository URL
            </label>
            <input
              id="repoUrl"
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repository"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              disabled={loading}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-md"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                '🔍 Analyze Repository'
              )}
            </button>

            {repoData && (
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-start gap-3">
              <span className="text-2xl">❌</span>
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-200">Error</h3>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Repository Info & File Tree */}
      {repoData && (
        <div className="space-y-6">
          {/* Repository Info Card */}
          {repoData.info && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {repoData.info.fullName}
                  </h3>
                  {repoData.info.description && (
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                      {repoData.info.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 mt-4 text-sm">
                    <div className="flex items-center gap-1">
                      <span>⭐</span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {repoData.info.stars.toLocaleString()} stars
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>🔱</span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {repoData.info.forks.toLocaleString()} forks
                      </span>
                    </div>
                    {repoData.info.language && (
                      <div className="flex items-center gap-1">
                        <span>💻</span>
                        <span className="text-gray-700 dark:text-gray-300">
                          {repoData.info.language}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <span>🌿</span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {repoData.branch}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI Analysis Button */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                  <span>🤖</span>
                  AI-Powered Analysis
                </h3>
                <p className="text-purple-100 text-sm">
                  Get comprehensive insights about architecture, key modules, and recommendations
                </p>
              </div>
              <button
                onClick={analyzeWithBob}
                disabled={bobLoading}
                className="ml-4 px-6 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-purple-50 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors shadow-md whitespace-nowrap"
              >
                {bobLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Analyzing...
                  </span>
                ) : (
                  '🚀 Analyze with AI'
                )}
              </button>
            </div>
          </div>

          {/* Bob AI Analysis Results */}
          {bobAnalysis && (
            <BobAnalysis analysis={bobAnalysis} />
          )}

          {/* File Tree Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                📁 Repository Structure
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {repoData.tree.length} items at root level
              </p>
            </div>
            <div className="p-4 max-h-[600px] overflow-y-auto">
              {repoData.tree.length > 0 ? (
                <FileTree nodes={repoData.tree} />
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No files found in this repository
                </div>
              )}
            </div>
          </div>

          {/* Chat with Code Section */}
          <ChatWithCode repoData={repoData.tree} analysisData={analysisData} />
        </div>
      )}
    </div>
  );
}

// Made with Bob
