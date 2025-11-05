import StateTracker from './StateTracker';
import HistoryStorage from './HistoryStorage';

class TimeTravelEngine {
  constructor() {
    this.storage = new HistoryStorage();
    this.tracker = null;
    this.snapshots = [];
    this.currentIndex = -1;
    this.isRecording = false;
    this.startTime = null;
    this.listeners = new Set();
    this.currentState = null;
  }

  async init() {
    await this.storage.init();
    this.tracker = new StateTracker(this.handleStateChange.bind(this));
  }

  // Start recording
  startRecording(initialState) {
    this.isRecording = true;
    this.startTime = Date.now();
    this.currentState = this.tracker.deepClone(initialState);
    
    this.createSnapshot({
      type: 'INITIAL',
      state: this.currentState,
      timestamp: this.startTime,
      relativeTime: 0
    });
  }

  // Stop recording
  stopRecording() {
    this.isRecording = false;
  }

  // Handle state changes from tracker
  handleStateChange(change) {
    if (!this.isRecording) return;

    const relativeTime = Date.now() - this.startTime;
    
    this.createSnapshot({
      type: change.type,
      change,
      state: this.tracker.deepClone(this.currentState),
      timestamp: Date.now(),
      relativeTime
    });

    this.notifyListeners();
  }

  // Create and store snapshot
  async createSnapshot(snapshot) {
    try {
      const id = await this.storage.saveSnapshot(snapshot);
      snapshot.id = id;
      this.snapshots.push(snapshot);
      this.currentIndex = this.snapshots.length - 1;
    } catch (error) {
      console.error('Failed to save snapshot:', error);
    }
  }

  // Load all snapshots
  async loadSnapshots() {
    try {
      this.snapshots = await this.storage.getAllSnapshots();
      this.currentIndex = this.snapshots.length - 1;
      this.notifyListeners();
    } catch (error) {
      console.error('Failed to load snapshots:', error);
    }
  }

  // Jump to specific snapshot
  jumpToSnapshot(index) {
    if (index >= 0 && index < this.snapshots.length) {
      this.currentIndex = index;
      this.notifyListeners();
      return this.snapshots[index];
    }
    return null;
  }

  // Step backward
  stepBack() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.notifyListeners();
      return this.snapshots[this.currentIndex];
    }
    return null;
  }

  // Step forward
  stepForward() {
    if (this.currentIndex < this.snapshots.length - 1) {
      this.currentIndex++;
      this.notifyListeners();
      return this.snapshots[this.currentIndex];
    }
    return null;
  }

  // Get current snapshot
  getCurrentSnapshot() {
    return this.currentIndex >= 0 ? this.snapshots[this.currentIndex] : null;
  }

  // Get all snapshots
  getAllSnapshots() {
    return this.snapshots;
  }

  // Clear history
  async clearHistory() {
    await this.storage.clearAll();
    this.snapshots = [];
    this.currentIndex = -1;
    this.notifyListeners();
  }

  // AI Analysis - detect patterns and issues
  analyzeHistory() {
    const issues = [];
    const patterns = {
      rapidChanges: 0,
      errors: 0,
      undefinedAccess: 0,
      nullErrors: 0
    };

    let lastTimestamp = 0;

    this.snapshots.forEach((snapshot, index) => {
      // Detect rapid state changes
      if (lastTimestamp && snapshot.timestamp - lastTimestamp < 10) {
        patterns.rapidChanges++;
      }
      lastTimestamp = snapshot.timestamp;

      // Detect errors
      if (snapshot.type === 'FUNCTION_ERROR') {
        patterns.errors++;
        issues.push({
          index,
          type: 'ERROR',
          message: `Error in ${snapshot.change?.functionName}: ${snapshot.change?.error}`,
          timestamp: snapshot.relativeTime
        });
      }

      // Detect undefined/null access
      if (snapshot.change?.newValue === undefined || snapshot.change?.newValue === null) {
        patterns.undefinedAccess++;
        issues.push({
          index,
          type: 'UNDEFINED',
          message: `${snapshot.change?.path} set to ${snapshot.change?.newValue}`,
          timestamp: snapshot.relativeTime
        });
      }
    });

    return {
      issues,
      patterns,
      suggestions: this.generateSuggestions(patterns, issues)
    };
  }

  generateSuggestions(patterns, issues) {
    const suggestions = [];

    if (patterns.rapidChanges > 10) {
      suggestions.push({
        severity: 'warning',
        message: `Detected ${patterns.rapidChanges} rapid state changes. Consider batching updates.`
      });
    }

    if (patterns.errors > 0) {
      suggestions.push({
        severity: 'error',
        message: `Found ${patterns.errors} errors. Check error handlers and validation.`
      });
    }

    if (patterns.undefinedAccess > 3) {
      suggestions.push({
        severity: 'warning',
        message: `Detected ${patterns.undefinedAccess} undefined/null values. Add null checks.`
      });
    }

    if (issues.length === 0) {
      suggestions.push({
        severity: 'success',
        message: 'No critical issues detected! 🎉'
      });
    }

    return suggestions;
  }

  // Subscribe to updates
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Notify all listeners
  notifyListeners() {
    this.listeners.forEach(listener => listener());
  }

  // Export session
  exportSession() {
    return {
      startTime: this.startTime,
      snapshots: this.snapshots,
      analysis: this.analyzeHistory()
    };
  }

  // Import session
  async importSession(sessionData) {
    this.startTime = sessionData.startTime;
    this.snapshots = sessionData.snapshots;
    this.currentIndex = this.snapshots.length - 1;
    
    // Store in IndexedDB
    for (const snapshot of this.snapshots) {
      await this.storage.saveSnapshot(snapshot);
    }
    
    this.notifyListeners();
  }
}

export default TimeTravelEngine;