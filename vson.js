const { VSONTypeError, VSONSyntaxError, VSONReferenceError } = require('./vson-errors');

class VSON {
  constructor() {
    this.data = {};
  }

  // ------------------------
  // PARSE
  // ------------------------
  static parse(text) {
    try {
      if (typeof text !== "string") {
        throw new VSONTypeError("VSON.parse expects a string input");
      }

      // Helper function to skip whitespace
      function skipWhitespace(str, pos) {
        while (pos < str.length && (str[pos] === " " || str[pos] === "\t" || str[pos] === "\n" || str[pos] === "\r")) {
          pos++;
        }
        return pos;
      }

      //parse a string value
      function parseString(str, pos) {
        if (str[pos] !== '"') {
          throw new VSONSyntaxError(`Expected string to start with ", found: ${str[pos]} at position ${pos}`);
        }
        pos++; 
        let result = "";
        while (pos < str.length && str[pos] !== '"') {
          result += str[pos];
          pos++;
        }
        if (pos >= str.length) {
          throw new VSONSyntaxError("Unterminated string");
        }
        pos++; // skip closing quote
        return { value: result, pos: pos };
      }

      // Helper function to parse a number
      function parseNumber(str, pos) {
        let numStr = "";
        let hasDot = false;
        while (pos < str.length) {
          const char = str[pos];
          if (char >= "0" && char <= "9") {
            numStr += char;
            pos++;
          } else if (char === "." && !hasDot) {
            numStr += char;
            hasDot = true;
            pos++;
          } else {
            break;
          }
        }
        if (numStr.length === 0) {
          throw new VSONSyntaxError(`Invalid number at position ${pos}`);
        }
        return { value: hasDot ? parseFloat(numStr) : parseInt(numStr, 10), pos: pos };
      }

      // Helper function to parse a keyword (true, false, null)
      function parseKeyword(str, pos) {
        const keywords = ["true", "false", "null"];
        for (let keyword of keywords) {
          let match = true;
          for (let i = 0; i < keyword.length; i++) {
            if (pos + i >= str.length || str[pos + i] !== keyword[i]) {
              match = false;
              break;
            }
          }
          if (match) {
            let value;
            if (keyword === "true") value = true;
            else if (keyword === "false") value = false;
            else value = null;
            return { value: value, pos: pos + keyword.length };
          }
        }
        throw new VSONSyntaxError(`Invalid keyword at position ${pos}`);
      }

      // Main parsing logic
      let pos = 0;
      pos = skipWhitespace(text, pos);

      // Check for opening brace
      if (pos >= text.length || text[pos] !== "{") {
        throw new VSONSyntaxError("VSON must start with {");
      }
      pos++; // skip opening brace
      pos = skipWhitespace(text, pos);

      const obj = {};

      // Check for empty object
      if (pos < text.length && text[pos] === "}") {
        return obj;
      }

      // Parse key-value pairs
      while (pos < text.length) {
        // Parse key
        pos = skipWhitespace(text, pos);
        if (text[pos] !== '"') {
          throw new VSONSyntaxError(`Expected key to start with ", found: ${text[pos]} at position ${pos}`);
        }
        const keyResult = parseString(text, pos);
        const key = keyResult.value;
        pos = keyResult.pos;

        // Skip whitespace and find colon
        pos = skipWhitespace(text, pos);
        if (pos >= text.length || text[pos] !== ":") {
          throw new VSONSyntaxError(`Expected : after key, found: ${text[pos] || "end of string"} at position ${pos}`);
        }
        pos++; // skip colon
        pos = skipWhitespace(text, pos);

        // Parse value
        let value;
        if (text[pos] === '"') {
          // String value
          const valResult = parseString(text, pos);
          value = valResult.value;
          pos = valResult.pos;
        } else if ((text[pos] >= "0" && text[pos] <= "9") || text[pos] === "-") {
          // Number value
          const isNegative = text[pos] === "-";
          if (isNegative) pos++;
          const numResult = parseNumber(text, pos);
          value = isNegative ? -numResult.value : numResult.value;
          pos = numResult.pos;
        } else if (text[pos] === "t" || text[pos] === "f" || text[pos] === "n") {
          // Boolean or null
          const keywordResult = parseKeyword(text, pos);
          value = keywordResult.value;
          pos = keywordResult.pos;
        } else {
          throw new VSONSyntaxError(`Unexpected character in value: ${text[pos]} at position ${pos}`);
        }

        obj[key] = value;

        // Skip whitespace and check for comma or closing brace
        pos = skipWhitespace(text, pos);
        if (pos >= text.length) {
          throw new VSONSyntaxError("Unexpected end of string - missing closing brace");
        }
        if (text[pos] === "}") {
          pos++; // skip closing brace
          break;
        } else if (text[pos] === ",") {
          pos++; // skip comma
        } else {
          throw new VSONSyntaxError(`Expected , or }, found: ${text[pos]} at position ${pos}`);
        }
      }

      // Skip any remaining whitespace after closing brace
      pos = skipWhitespace(text, pos);
      if (pos < text.length) {
        throw new VSONSyntaxError(`Unexpected characters after closing brace: ${text[pos]} at position ${pos}`);
      }

      return obj;
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // STRINGIFY 
  // ------------------------
  static stringify(obj) {
    try {
      if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
        throw new VSONTypeError("VSON.stringify expects a non-null object");
      }

      // Helper function to convert number to string
      function numberToString(num) {
        if (num === 0) return "0";
        let result = "";
        let isNegative = false;
        if (num < 0) {
          isNegative = true;
          num = -num;
        }

        // Handle integer part
        let intPart = Math.floor(num);
        if (intPart === 0) {
          result = "0";
        } else {
          let intStr = "";
          while (intPart > 0) {
            intStr = String.fromCharCode(48 + (intPart % 10)) + intStr;
            intPart = Math.floor(intPart / 10);
          }
          result = intStr;
        }

        // Handle decimal part
        let decimalPart = num - Math.floor(num);
        if (decimalPart > 0) {
          result += ".";
          let precision = 0;
          let temp = decimalPart;
          while (temp > 0 && precision < 15) {
            temp *= 10;
            const digit = Math.floor(temp);
            result += String.fromCharCode(48 + digit);
            temp -= digit;
            precision++;
          }
        }

        return isNegative ? "-" + result : result;
      }

      // Helper function to stringify a value
      function stringifyValue(value) {
        if (typeof value === "string") {
          return '"' + value + '"';
        } else if (typeof value === "number") {
          return numberToString(value);
        } else if (typeof value === "boolean") {
          return value ? "true" : "false";
        } else if (value === null) {
          return "null";
        } else {
          throw new VSONTypeError(`VSON.stringify only supports string, number, boolean, null. Found: ${typeof value}`);
        }
      }

      // Build the result string character by character
      let result = "{";
      let first = true;

      for (let key in obj) {
        if (Object.hasOwnProperty.call(obj, key)) {
          if (!first) {
            result += ",";
          }
          first = false;

          // Add key with quotes
          result += '"' + key + '"';
          result += ":";
          
          // Add value
          result += stringifyValue(obj[key]);
        }
      }

      result += "}";
      return result;
    } catch (error) {
        switch (error.constructor) {
            case VSONTypeError:
              console.error("Type error:", error.message);
              throw error;
            case VSONReferenceError:
              console.error("Reference error:", error.message);
              throw error;
            case VSONSyntaxError:
              console.error("Syntax error:", error.message);
              throw error;
            default:
              console.error("Unknown error:", error);
              throw error;
        }
    }
  }

  // ------------------------
  // GET 
  // ------------------------
  get(key) {
    try {
      if (typeof key !== "string") {
        throw new VSONTypeError("VSON.get expects a string key");
      }

      if (!(key in this.data)) {
        throw new VSONReferenceError(`Key "${key}" does not exist in VSON data`);
      }

      return this.data[key];
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // PUT 
  // ------------------------
  put(key, value) {
    try {
      if (typeof key !== "string") {
        throw new VSONTypeError("VSON.put expects a string key");
      }

      if (key.length === 0) {
        throw new VSONSyntaxError("VSON.put key cannot be an empty string");
      }

      // Validate value type
      if (typeof value !== "string" && 
          typeof value !== "number" && 
          typeof value !== "boolean" && 
          value !== null) {
        throw new VSONTypeError(`VSON.put only supports string, number, boolean, null. Received: ${typeof value}`);
      }

      this.data[key] = value;
      return this;
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // ERASE 
  // ------------------------
  erase(key) {
    try {
      if (typeof key !== "string") {
        throw new VSONTypeError("VSON.erase expects a string key");
      }

      if (!(key in this.data)) {
        throw new VSONReferenceError(`Key "${key}" does not exist in VSON data`);
      }

      delete this.data[key];
      return this;
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // CLEARALL 
  // ------------------------
  clearAll() {
    try {
      this.data = {};
      return this;
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // LOAD 
  // ------------------------
  load(text) {
    try {
      this.data = VSON.parse(text);
      return this;
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // TOJSON 
  // ------------------------
  toJSON() {
    try {
      return VSON.stringify(this.data);
    } catch (error) {
      switch (error.constructor) {
        case VSONTypeError:
          console.error("Type error:", error.message);
          throw error;
        case VSONReferenceError:
          console.error("Reference error:", error.message);
          throw error;
        case VSONSyntaxError:
          console.error("Syntax error:", error.message);
          throw error;
        default:
          console.error("Unknown error:", error);
          throw error;
      }
    }
  }

  // ------------------------
  // GETALL 
  // ------------------------
  getAll() {
    return { ...this.data };
  }
}

module.exports = VSON;
