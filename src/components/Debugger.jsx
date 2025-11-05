import { motion } from 'framer-motion';
import { 
  Play, Pause, SkipBack, SkipForward, Download, Upload, 
  Trash2, Bug, Eye, List, Brain
} from 'lucide-react';
import Timeline from './Timeline';
import StateInspector from './StateInspector';
import ActionLog from './ActionLog';
import AIAnalysis from './AIAnalysis';
import { useState } from 'react';

export default function Debugger({ 
  isRecording, 
  onStartRecording, 
  onStopRecording,
  snapshots,
  currentIndex,
  onJumpTo,
  onStepBack,
  onStepForward,
  onClearHistory,
  analysis,
  onRunAnalysis,
  onExport,
  onImport
}) {
  const [activeTab, setActiveTab] = useState('inspector');
  
  const currentSnapshot = snapshots[currentIndex];

  const tabs = [
    { id: 'inspector', label: 'State Inspector', icon: Eye },
    { id: 'actions', label: 'Action Log', icon: List },
    { id: 'analysis', label: 'AI Analysis', icon: Brain }
  ];

  return (
    <div className="h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-neon-blue/20 rounded-lg animate-pulse-slow">
              <Bug className="text-neon-blue" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                Time-Travel Debugger
              </h1>
              <p className="text-sm text-gray-400">Rewind, replay, and analyze</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isRecording ? (
              <button
                onClick={onStartRecording}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-lg hover:shadow-green-500/50"
              >
                <Play size={18} />
                <span>Start Recording</span>
              </button>
            ) : (
              <button
                onClick={onStopRecording}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-lg hover:shadow-red-500/50 animate-pulse"
              >
                <Pause size={18} />
                <span>Stop Recording</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gray-900 border-b border-gray-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={onStepBack}
              disabled={currentIndex <= 0}
              className="p-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
              title="Step Back"
            >
              <SkipBack size={20} />
            </button>
            <button
              onClick={onStepForward}
              disabled={currentIndex >= snapshots.length - 1}
              className="p-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
              title="Step Forward"
            >
              <SkipForward size={20} />
            </button>
            
            <div className="text-sm text-gray-400 ml-4">
              Snapshot {currentIndex + 1} of {snapshots.length}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onExport}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              title="Export Session"
            >
              <Download size={20} />
            </button>
            <button
              onClick={onImport}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              title="Import Session"
            >
              <Upload size={20} />
            </button>
            <button
              onClick={onClearHistory}
              className="p-2 bg-gray-800 hover:bg-red-900 rounded-lg transition-colors"
              title="Clear History"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        <Timeline 
          snapshots={snapshots}
          currentIndex={currentIndex}
          onJumpTo={onJumpTo}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Tabs */}
        <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
          <div className="p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${activeTab === tab.id 
                    ? 'bg-neon-blue/20 text-neon-blue border border-neon-blue/30' 
                    : 'hover:bg-gray-800 text-gray-400'
                  }
                `}
              >
                <tab.icon size={18} />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'inspector' && (
              <StateInspector snapshot={currentSnapshot} />
            )}
            {activeTab === 'actions' && (
              <ActionLog 
                snapshots={snapshots}
                currentIndex={currentIndex}
                onSelectSnapshot={onJumpTo}
              />
            )}
            {activeTab === 'analysis' && (
              <AIAnalysis 
                analysis={analysis}
                onRunAnalysis={onRunAnalysis}
              />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}