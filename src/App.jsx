import { useState } from 'react';
import { useTimeTravelDebugger } from './hooks/useTimeTravelDebugger';
import Debugger from './components/Debugger';
import DemoApp from './demo/DemoApp';

function App() {
  const [showDebugger, setShowDebugger] = useState(true);
  
  const {
    state,
    updateState,
    trackEvent,
    isRecording,
    startRecording,
    stopRecording,
    snapshots,
    currentIndex,
    jumpTo,
    stepBack,
    stepForward,
    analysis,
    runAnalysis,
    clearHistory,
    exportSession,
    importSession
  } = useTimeTravelDebugger({
    user: { name: 'John Doe', email: 'john@example.com' },
    cart: { items: [], total: 0 },
    settings: { theme: 'dark', notifications: true }
  });

  const handleExport = () => {
    const session = exportSession();
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug-session-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const session = JSON.parse(event.target.result);
            importSession(session);
          } catch (err) {
            alert('Failed to import session');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="flex h-screen">
      {/* Demo App - Left Side */}
      <div className={`${showDebugger ? 'w-1/2' : 'w-full'} overflow-auto`}>
        <DemoApp 
          state={state}
          updateState={updateState}
          trackEvent={trackEvent}
        />
        
        {/* Toggle Debugger Button */}
        <button
          onClick={() => setShowDebugger(!showDebugger)}
          className="fixed top-4 right-4 z-50 px-4 py-2 bg-neon-blue/90 hover:bg-neon-blue backdrop-blur rounded-lg font-semibold shadow-lg hover:shadow-neon-blue/50 transition-all"
        >
          {showDebugger ? 'Hide Debugger' : 'Show Debugger'}
        </button>
      </div>

      {/* Debugger - Right Side */}
      {showDebugger && (
        <div className="w-1/2 border-l border-gray-800">
          <Debugger
            isRecording={isRecording}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            snapshots={snapshots}
            currentIndex={currentIndex}
            onJumpTo={jumpTo}
            onStepBack={stepBack}
            onStepForward={stepForward}
            onClearHistory={clearHistory}
            analysis={analysis}
            onRunAnalysis={runAnalysis}
            onExport={handleExport}
            onImport={handleImport}
          />
        </div>
      )}
    </div>
  );
}

export default App;