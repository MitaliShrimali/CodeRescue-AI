'use client';

import { useState } from 'react';
import { FileNode } from '@/types/repository';

interface FileTreeProps {
  nodes: FileNode[];
  level?: number;
  parentPath?: string;
}

export function FileTree({ nodes, level = 0, parentPath = '' }: FileTreeProps) {
  return (
    <div className="space-y-0.5">
      {nodes.map((node, index) => (
        <FileTreeNode
          key={`${node.path}-${index}`}
          node={node}
          level={level}
          parentPath={parentPath}
        />
      ))}
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileNode;
  level: number;
  parentPath: string;
}

function FileTreeNode({ node, level, parentPath }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  const [isHovered, setIsHovered] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleFileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'file') {
      console.log('File clicked:', node.path);
      // TODO: Implement file preview/content display
    }
  };

  const getIcon = () => {
    if (node.type === 'dir') {
      return isExpanded ? '📂' : '📁';
    }
    
    // File icons based on extension
    const ext = node.name.split('.').pop()?.toLowerCase();
    const iconMap: Record<string, string> = {
      'ts': '🔷',
      'tsx': '⚛️',
      'js': '🟨',
      'jsx': '⚛️',
      'json': '📋',
      'md': '📝',
      'css': '🎨',
      'html': '🌐',
      'py': '🐍',
      'java': '☕',
      'go': '🔵',
      'rs': '🦀',
      'yml': '⚙️',
      'yaml': '⚙️',
      'xml': '📄',
      'sql': '🗄️',
      'sh': '🔧',
      'env': '🔐',
      'gitignore': '🚫',
      'dockerfile': '🐳',
      'c': '🔵',
      'cpp': '🔵',
      'h': '🔵',
      'rb': '💎',
      'php': '🐘',
      'swift': '🦅',
      'kt': '🟣',
    };
    
    return iconMap[ext || ''] || '📄';
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  // Calculate indentation with tree lines
  const renderTreeLines = () => {
    const lines = [];
    for (let i = 0; i < level; i++) {
      lines.push(
        <div
          key={i}
          className="absolute h-full border-l border-gray-300 dark:border-gray-600"
          style={{ left: `${i * 24 + 12}px` }}
        />
      );
    }
    return lines;
  };

  return (
    <div className="relative">
      {/* Tree indentation lines */}
      {level > 0 && renderTreeLines()}
      
      {/* Horizontal connector line */}
      {level > 0 && (
        <div
          className="absolute h-px bg-gray-300 dark:border-gray-600"
          style={{
            left: `${(level - 1) * 24 + 12}px`,
            top: '16px',
            width: '12px',
          }}
        />
      )}

      <div
        className={`
          relative flex items-center gap-2 py-1.5 px-2 rounded-md
          transition-all duration-200 ease-in-out
          ${isHovered ? 'bg-blue-50 dark:bg-blue-900/20 shadow-sm' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}
          ${node.type === 'file' ? 'cursor-pointer' : 'cursor-default'}
          ${level === 0 ? 'font-medium' : ''}
        `}
        style={{ paddingLeft: `${level * 24 + 8}px` }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={node.type === 'file' ? handleFileClick : toggleExpand}
      >
        {/* Expand/collapse arrow for folders */}
        {hasChildren && (
          <button
            onClick={toggleExpand}
            className="flex items-center justify-center w-4 h-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-transform duration-200"
            style={{
              transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
            }}
          >
            <span className="text-xs">▶</span>
          </button>
        )}
        {!hasChildren && <span className="w-4" />}
        
        {/* File/folder icon */}
        <span className="text-lg flex-shrink-0">{getIcon()}</span>
        
        {/* File/folder name */}
        <span
          className={`
            flex-1 text-sm truncate
            ${node.type === 'file'
              ? 'text-blue-600 dark:text-blue-400 hover:underline'
              : 'text-gray-900 dark:text-gray-100'
            }
          `}
        >
          {node.name}
        </span>
        
        {/* File size */}
        {node.type === 'file' && node.size !== undefined && (
          <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
            {formatSize(node.size)}
          </span>
        )}

        {/* Folder item count */}
        {node.type === 'dir' && hasChildren && (
          <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">
            {node.children?.length} items
          </span>
        )}
      </div>
      
      {/* Children with smooth animation */}
      {hasChildren && (
        <div
          className={`
            overflow-hidden transition-all duration-300 ease-in-out
            ${isExpanded ? 'max-h-[10000px] opacity-100' : 'max-h-0 opacity-0'}
          `}
        >
          {node.children && (
            <FileTree
              nodes={node.children}
              level={level + 1}
              parentPath={node.path}
            />
          )}
        </div>
      )}
    </div>
  );
}

// Made with Bob
