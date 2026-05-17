'use client';

import { BobAnalyzeResponse } from '@/types/bobAnalysis';

interface BobAnalysisProps {
  analysis: BobAnalyzeResponse;
}

export function BobAnalysis({ analysis }: BobAnalysisProps) {
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'complex':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getImportanceIcon = (importance: string) => {
    switch (importance) {
      case 'critical':
        return '🔴';
      case 'important':
        return '🟡';
      case 'supporting':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'framework':
        return '🏗️';
      case 'library':
        return '📚';
      case 'tool':
        return '🔧';
      case 'database':
        return '💾';
      default:
        return '📦';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🤖</span>
          <h2 className="text-2xl font-bold">Bob AI Analysis</h2>
        </div>
        <p className="text-blue-100 text-sm">
          Powered by {analysis.metadata.aiProvider === 'ibm-bob' ? 'IBM watsonx.ai' : 
                      analysis.metadata.aiProvider === 'openai' ? 'OpenAI' : 'Pattern Analysis'}
          {' • '}
          Analyzed {new Date(analysis.metadata.analyzedAt).toLocaleString()}
          {' • '}
          {analysis.metadata.processingTime}ms
        </p>
      </div>

      {/* Project Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>📊</span>
          Project Summary
        </h3>
        
        <div className="space-y-4">
          <div>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {analysis.summary.description}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Type</div>
              <div className="font-semibold text-gray-900 dark:text-white">
                {analysis.summary.projectType}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Complexity</div>
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getComplexityColor(analysis.summary.complexity)}`}>
                  {analysis.summary.complexity}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Size</div>
              <div className="font-semibold text-gray-900 dark:text-white">
                {analysis.summary.estimatedSize}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Languages</div>
              <div className="font-semibold text-gray-900 dark:text-white text-sm">
                {analysis.summary.primaryLanguages.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Architecture Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>🏗️</span>
          Architecture Overview
        </h3>

        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <div className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">Pattern</div>
            <div className="text-lg font-semibold text-blue-900 dark:text-blue-100">
              {analysis.architecture.pattern}
            </div>
          </div>

          {analysis.architecture.layers.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Architecture Layers</h4>
              <div className="space-y-3">
                {analysis.architecture.layers.map((layer, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                    <div className="font-semibold text-gray-900 dark:text-white mb-2">
                      {layer.name}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {layer.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {layer.technologies.map((tech, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs font-medium">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
            <div className="text-sm text-purple-600 dark:text-purple-400 font-medium mb-1">Data Flow</div>
            <div className="text-purple-900 dark:text-purple-100 font-mono text-sm">
              {analysis.architecture.dataFlow}
            </div>
          </div>

          {analysis.architecture.keyTechnologies.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Key Technologies</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.architecture.keyTechnologies.map((tech, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center gap-2 mb-1">
                      <span>{getCategoryIcon(tech.category)}</span>
                      <span className="font-semibold text-gray-900 dark:text-white text-sm">
                        {tech.name}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {tech.purpose}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Key Modules */}
      {analysis.keyModules.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span>📦</span>
            Key Modules
          </h3>

          <div className="space-y-3">
            {analysis.keyModules.map((module, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span>{getImportanceIcon(module.importance)}</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {module.name}
                    </span>
                  </div>
                  <span className="px-2 py-1 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded text-xs font-medium">
                    {module.type}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {module.purpose}
                </p>
                <div className="text-xs text-gray-500 dark:text-gray-500 font-mono">
                  {module.path}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span>💡</span>
            Recommendations
          </h3>

          <div className="space-y-3">
            {analysis.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800">
                <span className="text-amber-600 dark:text-amber-400 font-bold text-lg">
                  {index + 1}.
                </span>
                <p className="text-gray-700 dark:text-gray-300 flex-1">
                  {recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Made with Bob