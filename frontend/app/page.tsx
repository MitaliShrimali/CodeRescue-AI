import { RepositoryAnalyzer } from '@/components/RepositoryAnalyzer';

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <main className="flex flex-1 w-full flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            CodeRescue AI
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Your AI-powered developer assistant for analyzing repositories, explaining code, and fixing issues
          </p>
        </div>

        {/* Repository Analyzer */}
        <RepositoryAnalyzer />

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16 w-full max-w-6xl">
          <FeatureCard
            icon="🔍"
            title="Analyze Repos"
            description="Deep analysis of GitHub repositories"
          />
          <FeatureCard
            icon="💬"
            title="Chat with Code"
            description="Ask questions about your codebase"
          />
          <FeatureCard
            icon="🔧"
            title="Fix Issues"
            description="AI-powered code fixes and suggestions"
          />
          <FeatureCard
            icon="📚"
            title="Generate Docs"
            description="Automatic documentation generation"
          />
        </div>
      </main>
    </div>
  );
}

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}

// Made with Bob
