import { useState, useEffect, useRef, useCallback } from 'react';
import TimeTravelEngine from '../core/TimeTravelEngine';

export function useTimeTravelDebugger(initialState = {}) {
  const [state, setState] = useState(initialState);
  const [snapshots, setSnapshots] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isRecording, setIsRecording] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  
  const engineRef = useRef(null);
  const trackedStateRef = useRef(null);

  // Initialize engine
  useEffect(() => {
    const initEngine = async () => {
      const engine = new TimeTravelEngine();
      await engine.init();
      engineRef.current = engine;

      // Subscribe to updates
      const unsubscribe = engine.subscribe(() => {
        setSnapshots([...engine.getAllSnapshots()]);
        setCurrentIndex(engine.currentIndex);
      });

      return unsubscribe;
    };

    initEngine();
  }, []);

  // Start recording
  const startRecording = useCallback(() => {
    if (engineRef.current) {
      trackedStateRef.current = engineRef.current.tracker.track(state);
      engineRef.current.startRecording(state);
      setIsRecording(true);
    }
  }, [state]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.stopRecording();
      setIsRecording(false);
    }
  }, []);

  // Update state (tracked)
  const updateState = useCallback((updates) => {
    setState(prev => {
      const newState = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
      
      if (trackedStateRef.current && engineRef.current?.isRecording) {
        Object.assign(trackedStateRef.current, newState);
      }
      
      return newState;
    });
  }, []);

  // Track user event
  const trackEvent = useCallback((eventType, eventData) => {
    if (engineRef.current?.tracker) {
      engineRef.current.tracker.trackEvent(eventType, eventData);
    }
  }, []);

  // Time travel controls
  const jumpTo = useCallback((index) => {
    if (engineRef.current) {
      const snapshot = engineRef.current.jumpToSnapshot(index);
      if (snapshot?.state) {
        setState(snapshot.state);
      }
    }
  }, []);

  const stepBack = useCallback(() => {
    if (engineRef.current) {
      const snapshot = engineRef.current.stepBack();
      if (snapshot?.state) {
        setState(snapshot.state);
      }
    }
  }, []);

  const stepForward = useCallback(() => {
    if (engineRef.current) {
      const snapshot = engineRef.current.stepForward();
      if (snapshot?.state) {
        setState(snapshot.state);
      }
    }
  }, []);

  // Run analysis
  const runAnalysis = useCallback(() => {
    if (engineRef.current) {
      const result = engineRef.current.analyzeHistory();
      setAnalysis(result);
      return result;
    }
    return null;
  }, []);

  // Clear history
  const clearHistory = useCallback(async () => {
    if (engineRef.current) {
      await engineRef.current.clearHistory();
      setSnapshots([]);
      setCurrentIndex(-1);
      setAnalysis(null);
    }
  }, []);

  // Export/Import
  const exportSession = useCallback(() => {
    if (engineRef.current) {
      return engineRef.current.exportSession();
    }
    return null;
  }, []);

  const importSession = useCallback(async (sessionData) => {
    if (engineRef.current) {
      await engineRef.current.importSession(sessionData);
      setSnapshots([...engineRef.current.getAllSnapshots()]);
      setCurrentIndex(engineRef.current.currentIndex);
    }
  }, []);

  return {
    state,
    updateState,
    trackEvent,
    
    // Recording
    isRecording,
    startRecording,
    stopRecording,
    
    // Time travel
    snapshots,
    currentIndex,
    jumpTo,
    stepBack,
    stepForward,
    
    // Analysis
    analysis,
    runAnalysis,
    
    // Utilities
    clearHistory,
    exportSession,
    importSession
  };
}