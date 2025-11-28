// ------------------------
// VSON Custom Error Classes
// ------------------------

/**
 * VSON Error Interface Contract
 * Defines the required structure and methods that all VSON errors must implement
 * This acts as a security contract ensuring all errors follow the same pattern
 */
class VSONErrorInterface {
  /**
   * Interface validation - ensures all required properties exist
   * @param {Object} errorInstance - The error instance to validate
   * @throws {Error} If interface contract is not met
   */
  static validateInterface(errorInstance) {
    const requiredProperties = ['name', 'message', 'timestamp', 'source', 'errorType'];
    const requiredMethods = ['toString', 'toJSON'];
    
    for (const prop of requiredProperties) {
      if (!(prop in errorInstance)) {
        throw new Error(`VSON Error Interface violation: Missing required property '${prop}'`);
      }
    }
    
    for (const method of requiredMethods) {
      if (typeof errorInstance[method] !== 'function') {
        throw new Error(`VSON Error Interface violation: Missing required method '${method}'`);
      }
    }
  }

  /**
   * Validate message input for security
   * @param {*} message - The error message to validate
   * @returns {string} Validated and sanitized message
   */
  static validateMessage(message) {
    if (message === null || message === undefined) {
      return "Unknown error occurred";
    }
    
    if (typeof message !== "string") {
      return String(message);
    }
    
    // Security: Limit message length to prevent abuse
    const MAX_MESSAGE_LENGTH = 1000;
    if (message.length > MAX_MESSAGE_LENGTH) {
      return message.substring(0, MAX_MESSAGE_LENGTH) + "... (truncated)";
    }
    
    return message;
  }

  /**
   * Custom timestamp generation without using toISOString()
   * @returns {string} ISO 8601 formatted timestamp
   */
  static generateTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(3, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}Z`;
  }
}

/**
 * Base VSON Error Class
 * Completely implemented from scratch - NO Error class extension
 * Implements the VSON Error Interface contract
 * Note: Stack traces are optional and generated without extending Error
 */
class VSONError {
  constructor(message, errorType) {
    // Validate and sanitize message input
    const validatedMessage = VSONErrorInterface.validateMessage(message);
    
    // Set required interface properties - all from scratch, no Error inheritance
    this.name = errorType || "VSONError";
    this.message = validatedMessage;
    this.timestamp = VSONErrorInterface.generateTimestamp();
    this.source = "VSON";
    this.errorType = "Error";
    
    // Generate stack trace without extending Error class
    // Uses Error internally only for stack trace, but doesn't extend it
    this.stack = this.generateStackTrace();
    
    // Validate interface implementation
    VSONErrorInterface.validateInterface(this);
  }

  /**
   * Generate stack trace without extending Error
   * Uses Error internally only to capture stack, but this class doesn't extend it
   * @returns {string} Stack trace string
   */
  generateStackTrace() {
    // Create a real Error instance to get stack trace
    const tempErr = new Error();
    
    if (tempErr.stack) {
      const lines = tempErr.stack.split('\n');
      const filtered = [];
      // Filter out our own error class code
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line && 
            !line.includes('vson-errors.js') && 
            !line.includes('at new VSONError') &&
            !line.includes('at new VSONTypeError') &&
            !line.includes('at new VSONSyntaxError') &&
            !line.includes('at new VSONReferenceError')) {
          filtered.push(line);
        }
      }
      return filtered.join('\n') || 'Stack trace unavailable';
    }
    return 'Stack trace unavailable';
  }

  /**
   * Get error details as a formatted string
   * Required by interface contract
   * @returns {string} Formatted error information
   */
  toString() {
    return `${this.name}: ${this.message}`;
  }

  /**
   * Get error details as an object
   * Required by interface contract
   * @returns {Object} Error details object
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      errorType: this.errorType,
      timestamp: this.timestamp,
      source: this.source,
      stack: this.stack
    };
  }
}

/**
 * Custom TypeError for VSON operations
 * Implements VSON Error Interface contract
 * Used when type validation fails
 */
class VSONTypeError extends VSONError {
  constructor(message) {
    // Validate message through interface
    const validatedMessage = VSONErrorInterface.validateMessage(message);
    super(validatedMessage, "VSONTypeError");
    
    // Set error type as per interface contract
    this.errorType = "TypeError";
    
    // Validate interface implementation
    VSONErrorInterface.validateInterface(this);
  }

  /**
   * Get error details as a formatted string
   * Required by interface contract
   * @returns {string} Formatted error information
   */
  toString() {
    return `${this.name}: ${this.message}`;
  }

  /**
   * Get error details as an object
   * Required by interface contract
   * @returns {Object} Error details object
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      errorType: this.errorType,
      timestamp: this.timestamp,
      source: this.source
    };
  }
}

/**
 * Custom SyntaxError for VSON operations
 * Implements VSON Error Interface contract
 * Used when syntax/format validation fails
 */
class VSONSyntaxError extends VSONError {
  constructor(message) {
    // Validate message through interface
    const validatedMessage = VSONErrorInterface.validateMessage(message);
    super(validatedMessage, "VSONSyntaxError");
    
    // Set error type as per interface contract
    this.errorType = "SyntaxError";
    
    // Validate interface implementation
    VSONErrorInterface.validateInterface(this);
  }

  /**
   * Get error details as a formatted string
   * Required by interface contract
   * @returns {string} Formatted error information
   */
  toString() {
    return `${this.name}: ${this.message}`;
  }

  /**
   * Get error details as an object
   * Required by interface contract
   * @returns {Object} Error details object
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      errorType: this.errorType,
      timestamp: this.timestamp,
      source: this.source
    };
  }
}

/**
 * Custom ReferenceError for VSON operations
 * Implements VSON Error Interface contract
 * Used when referencing non-existent keys or resources
 */
class VSONReferenceError extends VSONError {
  constructor(message) {
    // Validate message through interface
    const validatedMessage = VSONErrorInterface.validateMessage(message);
    super(validatedMessage, "VSONReferenceError");
    
    // Set error type as per interface contract
    this.errorType = "ReferenceError";
    
    // Validate interface implementation
    VSONErrorInterface.validateInterface(this);
  }

  /**
   * Get error details as a formatted string
   * Required by interface contract
   * @returns {string} Formatted error information
   */
  toString() {
    return `${this.name}: ${this.message}`;
  }

  /**
   * Get error details as an object
   * Required by interface contract
   * @returns {Object} Error details object
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      errorType: this.errorType,
      timestamp: this.timestamp,
      source: this.source
    };
  }
}

module.exports = {
  VSONErrorInterface,
  VSONError,
  VSONTypeError,
  VSONSyntaxError,
  VSONReferenceError
};

