import { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function StateNode({ name, value, depth = 0 }) {
  const [isOpen, setIsOpen] = useState(depth < 2);
  const isExpandable = typeof value === 'object' && value !== null;
  
  const getValueColor = (val) => {
    if (val === null) return 'text-gray-500';
    if (val === undefined) return 'text-red-400';
    if (typeof val === 'string') return 'text-green-400';
    if (typeof val === 'number') return 'text-blue-400';
    if (typeof val === 'boolean') return 'text-yellow-400';
    return 'text-purple-400';
  };

  const formatValue = (val) => {
    if (val === null) return 'null';
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return `"${val}"`;
    if (typeof val === 'object') {
      if (Array.isArray(val)) return `Array(${val.length})`;
      return 'Object';
    }
    return String(val);
  };

  return (
    <div style={{ marginLeft: `${depth * 16}px` }}>
      <div 
        className="flex items-center gap-2 py-1 hover:bg-gray-800/50 rounded px-2 cursor-pointer group"
        onClick={() => isExpandable && setIsOpen(!isOpen)}
      >
        {isExpandable && (
          <motion.div
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight size={14} className="text-gray-500" />
          </motion.div>
        )}
        {!isExpandable && <div className="w-[14px]" />}
        
        <span className="text-neon-blue font-mono text-sm">{name}:</span>
        <span className={`font-mono text-sm ${getValueColor(value)}`}>
          {formatValue(value)}
        </span>
      </div>

      <AnimatePresence>
        {isExpandable && isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {Array.isArray(value) ? (
              value.map((item, index) => (
                <StateNode 
                  key={index} 
                  name={`[${index}]`} 
                  value={item} 
                  depth={depth + 1} 
                />
              ))
            ) : (
              Object.entries(value).map(([key, val]) => (
                <StateNode 
                  key={key} 
                  name={key} 
                  value={val} 
                  depth={depth + 1} 
                />
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function StateInspector({ snapshot }) {
  if (!snapshot) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Select a snapshot to inspect
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-gray-800">
        <div className="text-sm text-gray-400">
          Time: <span className="text-neon-blue font-mono">
            {(snapshot.relativeTime / 1000).toFixed(3)}s
          </span>
        </div>
        <div className="text-sm text-gray-400">
          Type: <span className="text-neon-purple font-mono">{snapshot.type}</span>
        </div>
      </div>

      {snapshot.change && (
        <div className="bg-gray-800/50 rounded-lg p-3 space-y-2">
          <div className="text-xs text-gray-400 uppercase tracking-wider">Change Details</div>
          {snapshot.change.path && (
            <div className="text-sm">
              <span className="text-gray-500">Path:</span>{' '}
              <span className="text-neon-blue font-mono">{snapshot.change.path}</span>
            </div>
          )}
          {snapshot.change.functionName && (
            <div className="text-sm">
              <span className="text-gray-500">Function:</span>{' '}
              <span className="text-yellow-400 font-mono">{snapshot.change.functionName}</span>
            </div>
          )}
          {snapshot.change.error && (
            <div className="text-sm text-red-400 font-mono">
              {snapshot.change.error}
            </div>
          )}
        </div>
      )}

      <div className="bg-gray-900 rounded-lg p-4 overflow-auto max-h-96">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">State</div>
        {snapshot.state && Object.keys(snapshot.state).length > 0 ? (
          Object.entries(snapshot.state).map(([key, value]) => (
            <StateNode key={key} name={key} value={value} />
          ))
        ) : (
          <div className="text-gray-500 text-sm">Empty state</div>
        )}
      </div>
    </div>
  );
}