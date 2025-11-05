import { motion } from 'framer-motion';
import { Brain, CheckCircle, AlertTriangle, XCircle, Sparkles } from 'lucide-react';

export default function AIAnalysis({ analysis, onRunAnalysis }) {
  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <Brain size={48} className="text-neon-purple opacity-50" />
        <button
          onClick={onRunAnalysis}
          className="px-6 py-3 bg-gradient-to-r from-neon-purple to-neon-pink rounded-lg font-semibold hover:shadow-lg hover:shadow-neon-purple/50 transition-all"
        >
          <div className="flex items-center gap-2">
            <Sparkles size={20} />
            <span>Run AI Analysis</span>
          </div>
        </button>
      </div>
    );
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'error': return XCircle;
      case 'warning': return AlertTriangle;
      case 'success': return CheckCircle;
      default: return AlertTriangle;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'error': return 'from-red-500 to-orange-500';
      case 'warning': return 'from-yellow-500 to-orange-500';
      case 'success': return 'from-green-500 to-emerald-500';
      default: return 'from-blue-500 to-purple-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon-purple/20 rounded-lg">
            <Brain className="text-neon-purple" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">AI Analysis</h3>
            <p className="text-sm text-gray-400">Powered by pattern detection</p>
          </div>
        </div>
        <button
          onClick={onRunAnalysis}
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Patterns */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400">Rapid Changes</div>
          <div className="text-2xl font-bold text-neon-blue mt-1">
            {analysis.patterns.rapidChanges}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400">Errors</div>
          <div className="text-2xl font-bold text-red-400 mt-1">
            {analysis.patterns.errors}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400">Undefined Access</div>
          <div className="text-2xl font-bold text-yellow-400 mt-1">
            {analysis.patterns.undefinedAccess}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400">Total Issues</div>
          <div className="text-2xl font-bold text-neon-purple mt-1">
            {analysis.issues.length}
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Suggestions
          </h4>
          {analysis.suggestions.map((suggestion, index) => {
            const Icon = getSeverityIcon(suggestion.severity);
            const colorClass = getSeverityColor(suggestion.severity);
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`
                  p-4 rounded-lg border-l-4 bg-gradient-to-r ${colorClass} bg-opacity-10
                `}
                style={{ borderLeftColor: 'currentColor' }}
              >
                <div className="flex items-start gap-3">
                  <Icon size={20} className="mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-200">{suggestion.message}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Issues List */}
      {analysis.issues.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Detected Issues
          </h4>
          <div className="space-y-2 max-h-64 overflow-auto">
            {analysis.issues.map((issue, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gray-800/50 rounded-lg p-3 border border-gray-700 hover:border-neon-blue/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className={`text-sm font-medium ${
                      issue.type === 'ERROR' ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {issue.message}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      at {(issue.timestamp / 1000).toFixed(3)}s
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                    {issue.type}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}