// Proxy-based state tracking system
class StateTracker {
    constructor(onStateChange) {
      this.onStateChange = onStateChange;
      this.trackedObjects = new WeakMap();
      this.callStack = [];
      this.actionCounter = 0;
    }
  
    // Create a tracked proxy for any object
    track(obj, path = 'root') {
      if (obj === null || typeof obj !== 'object') {
        return obj;
      }
  
      // Return existing proxy if already tracked
      if (this.trackedObjects.has(obj)) {
        return this.trackedObjects.get(obj);
      }
  
      const self = this;
      const proxy = new Proxy(obj, {
        get(target, prop, receiver) {
          const value = Reflect.get(target, prop, receiver);
          
          // Track nested objects
          if (value !== null && typeof value === 'object') {
            return self.track(value, `${path}.${String(prop)}`);
          }
          
          return value;
        },
  
        set(target, prop, value, receiver) {
          const oldValue = target[prop];
          const result = Reflect.set(target, prop, value, receiver);
          
          if (oldValue !== value) {
            const timestamp = Date.now();
            const actionId = ++self.actionCounter;
            
            self.onStateChange({
              type: 'SET',
              timestamp,
              actionId,
              path: `${path}.${String(prop)}`,
              oldValue: self.deepClone(oldValue),
              newValue: self.deepClone(value),
              stackTrace: self.getStackTrace()
            });
          }
          
          return result;
        },
  
        deleteProperty(target, prop) {
          const oldValue = target[prop];
          const result = Reflect.deleteProperty(target, prop);
          
          if (result) {
            const timestamp = Date.now();
            const actionId = ++self.actionCounter;
            
            self.onStateChange({
              type: 'DELETE',
              timestamp,
              actionId,
              path: `${path}.${String(prop)}`,
              oldValue: self.deepClone(oldValue),
              stackTrace: self.getStackTrace()
            });
          }
          
          return result;
        }
      });
  
      this.trackedObjects.set(obj, proxy);
      return proxy;
    }
  
    // Track function calls
    trackFunction(fn, name) {
      const self = this;
      return function(...args) {
        const timestamp = Date.now();
        const actionId = ++self.actionCounter;
        
        self.onStateChange({
          type: 'FUNCTION_CALL',
          timestamp,
          actionId,
          functionName: name,
          args: self.deepClone(args),
          stackTrace: self.getStackTrace()
        });
  
        try {
          const result = fn.apply(this, args);
          
          if (result instanceof Promise) {
            return result.then(res => {
              self.onStateChange({
                type: 'FUNCTION_RETURN',
                timestamp: Date.now(),
                actionId,
                functionName: name,
                returnValue: self.deepClone(res),
                success: true
              });
              return res;
            }).catch(err => {
              self.onStateChange({
                type: 'FUNCTION_ERROR',
                timestamp: Date.now(),
                actionId,
                functionName: name,
                error: err.message,
                success: false
              });
              throw err;
            });
          }
  
          self.onStateChange({
            type: 'FUNCTION_RETURN',
            timestamp: Date.now(),
            actionId,
            functionName: name,
            returnValue: self.deepClone(result),
            success: true
          });
  
          return result;
        } catch (err) {
          self.onStateChange({
            type: 'FUNCTION_ERROR',
            timestamp: Date.now(),
            actionId,
            functionName: name,
            error: err.message,
            success: false
          });
          throw err;
        }
      };
    }
  
    // Deep clone utility
    deepClone(obj) {
      if (obj === null || typeof obj !== 'object') return obj;
      if (obj instanceof Date) return new Date(obj);
      if (obj instanceof Array) return obj.map(item => this.deepClone(item));
      if (obj instanceof Set) return new Set([...obj].map(item => this.deepClone(item)));
      if (obj instanceof Map) return new Map([...obj].map(([k, v]) => [k, this.deepClone(v)]));
      
      try {
        return JSON.parse(JSON.stringify(obj));
      } catch {
        return obj;
      }
    }
  
    // Get stack trace
    getStackTrace() {
      const stack = new Error().stack;
      return stack ? stack.split('\n').slice(3, 6).join('\n') : '';
    }
  
    // Track user events
    trackEvent(eventType, eventData) {
      const timestamp = Date.now();
      const actionId = ++this.actionCounter;
      
      this.onStateChange({
        type: 'USER_EVENT',
        timestamp,
        actionId,
        eventType,
        eventData: this.deepClone(eventData)
      });
    }
  }
  
  export default StateTracker;