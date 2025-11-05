import { motion } from 'framer-motion';
import { Activity, AlertCircle, Edit, Trash2, Zap } from 'lucide-react';

export default function ActionLog({ snapshots, currentIndex, onSelectSnapshot }) {
  const getIcon = (type) => {
    switch (type) {
      case 'FUNCTION_ERROR': return AlertCircle;
      case 'SET': return Edit;
      case 'DELETE': return Trash2;
      case 'USER_EVENT': return Zap;
      default: return Activity;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'FUNCTION_ERROR': return 'bg-red-500/10 border-red-500/30 text-red-400';
      case 'SET': return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'DELETE': return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
      case 'USER_EVENT': return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      default: return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  const getActionDescription = (snapshot) => {
    const change = snapshot.change;
    if (!change) return snapshot.type;

    switch (snapshot.type) {
      case 'SET':
        return `Set ${change.path} = ${JSON.stringify(change.newValue)?.slice(0, 50)}`;
      case 'DELETE':
        return `Deleted ${change.path}`;
      case 'FUNCTION_CALL':
        return `Called ${change.functionName}()`;
      case 'FUNCTION_ERROR':
        return `Error in ${change.functionName}: ${change.error}`;
      case 'USER_EVENT':
        return `${change.eventType} event`;
      default:
        return snapshot.type;
    }
  };

  if (snapshots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-2">
        <Activity size={48} className="opacity-20" />
        <div>No actions recorded</div>
      </div>
    );
  }

  return (
    <div className="space-y-2 overflow-auto max-h-[600px] pr-2">
      {snapshots.map((snapshot, index) => {
        const Icon = getIcon(snapshot.type);
        const colorClass = getColor(snapshot.type);
        const isCurrent = index === currentIndex;
        
        return (
          <motion.div
            key={snapshot.id || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.02 }}
            className={`
              relative border rounded-lg p-3 cursor-pointer transition-all
              ${colorClass}
              ${isCurrent ? 'ring-2 ring-neon-blue shadow-lg' : 'hover:shadow-md'}
            `}
            onClick={() => onSelectSnapshot(index)}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 ${isCurrent ? 'animate-pulse' : ''}`}>
                <Icon size={18} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  {getActionDescription(snapshot)}
                </div>
                <div className="text-xs opacity-60 mt-1">
                  {(snapshot.relativeTime / 1000).toFixed(3)}s
                </div>
              </div>

              {isCurrent && (
                <motion.div
                  className="absolute -right-1 -top-1 w-3 h-3 bg-neon-blue rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}