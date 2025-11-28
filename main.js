const VSON = require('./vson');

// Static methods (parse and stringify)
let text = "{\"name\":\"John\",\"age\":30,\"active\":true}";
let parsed = VSON.parse(text);
console.log("Parsed:", parsed);
console.log("Stringified:", VSON.stringify(parsed));

// Instance methods (get, put, erase, clearAll)
const vson = new VSON();



// Handling errors

// VSONTypeError
VSON.parse(123);  // Throws: VSONTypeError - expects string, got number 

// VSONSyntaxError  
VSON.parse('{"name":"John"');  // Throws: VSONSyntaxError - missing closing brace  

// VSONReferenceError
vson.get("nonexistent");  // Throws: VSONReferenceError - key doesn't exist  





// vson.put("Name" , 8);
// console.log("Name:", vson.get("Name")); 
// console.log("All data:", vson.getAll());
// vson.load(text);
// console.log("Loaded data:", vson.getAll());
// console.log("Name:", vson.get("name")); 
// console.log("All data:", vson.getAll());

// vson.toJSON();
// console.log("JSON:", vson.toJSON());
// vson.put("fan", "Peter");
// vson.put("name", "John");
// vson.put("age", 30); s
// vson.put("active", true);
// vson.put("city", "New York");

// console.log("\nAfter putting values:");
// console.log("All data:", vson.getAll());

// // Get values
// console.log("\nGetting values:");
// console.log("Name:", vson.get("name"));
// console.log("Age:", vson.get("age"));

// // Erase a key
// vson.erase("city");
// console.log("\nAfter erasing 'city':");
// console.log("All data:", vson.getAll());

// // Load from string
// vson.load("{\"name\":\"Alice\",\"age\":25,\"active\":false}");
// console.log("\nAfter loading from string:");
// console.log("Name:", vson.get("name"));
// console.log("All data:", vson.getAll());
// console.log("JSON:", vson.toJSON());

// // Clear all
// vson.clearAll();
// console.log("\nAfter clearAll:");
// console.log("All data:", vson.getAll());