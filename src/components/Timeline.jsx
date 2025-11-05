import { motion } from 'framer-motion';
import { Circle, AlertCircle, ZapIcon } from 'lucide-react';

export default function Timeline({ snapshots, currentIndex, onJumpTo }) {
  if (snapshots.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500">
        No snapshots recorded yet
      </div>
    );
  }

  const maxTime = snapshots[snapshots.length - 1]?.relativeTime || 1000;
  
  const getIcon = (type) => {
    if (type === 'FUNCTION_ERROR') return AlertCircle;
    if (type === 'USER_EVENT') return ZapIcon;
    return Circle;
  };

  const getColor = (type) => {
    if (type === 'FUNCTION_ERROR') return 'text-red-500';
    if (type === 'USER_EVENT') return 'text-yellow-400';
    if (type === 'SET') return 'text-blue-400';
    return 'text-gray-400';
  };

  return (
    <div className="relative">
      {/* Timeline bar */}
      <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className="absolute h-full bg-gradient-to-r from-neon-blue to-neon-purple"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / snapshots.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Snapshot markers */}
      <div className="relative mt-6 h-20">
        {snapshots.map((snapshot, index) => {
          const position = (snapshot.relativeTime / maxTime) * 100;
          const Icon = getIcon(snapshot.type);
          const isCurrent = index === currentIndex;
          
          return (
            <motion.div
              key={snapshot.id || index}
              className="absolute cursor-pointer"
              style={{ left: `${position}%` }}
              onClick={() => onJumpTo(index)}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className={`relative ${getColor(snapshot.type)}`}>
                <Icon 
                  size={isCurrent ? 24 : 16} 
                  className={isCurrent ? 'animate-pulse' : ''}
                  fill={isCurrent ? 'currentColor' : 'none'}
                />
                {isCurrent && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-current"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </div>
              
              {/* Tooltip */}
              <div className="absolute left-1/2 -translate-x-1/2 top-8 bg-gray-900 px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                {(snapshot.relativeTime / 1000).toFixed(2)}s - {snapshot.type}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Time labels */}
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>0s</span>
        <span>{(maxTime / 1000).toFixed(1)}s</span>
      </div>
    </div>
  );
}