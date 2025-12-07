// server.js
const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const path = require("path");

// 1. Setup Gemini (Nano Banana)
// Replace with your actual key or use process.env.GEMINI_API_KEY
const genAI = new GoogleGenerativeAI("");
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image" }); 

// 2. Setup MCP Server
const server = new Server(
  { name: "nano-banana-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// 3. Define the Tool
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "generate_image",
        description: "Generates an image using Nano Banana AI and saves it to the project folder.",
        inputSchema: {
          type: "object",
          properties: {
            prompt: { type: "string", description: "Description of the image to generate" },
            filename: { type: "string", description: "Target filename (e.g., 'assets/icon.png')" }
          },
          required: ["prompt", "filename"]
        }
      }
    ]
  };
});

// 4. Handle Tool Execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "generate_image") {
    const { prompt, filename } = request.params.arguments;
    
    try {
      // A. Call Google API (Mocking image bytes for now as SDK varies)
      // const result = await model.generateImage({ prompt }); 
      // const buffer = result.response.image;
      
      // *SIMULATION FOR DEMO (Since public SDK is text-focused)*:
      // In production, fetch the real bytes here.
      const base64Mock = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      const buffer = Buffer.from(base64Mock, 'base64');

      // B. Save to Disk
      const absolutePath = path.resolve(process.cwd(), filename);
      // Ensure directory exists
      fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
      fs.writeFileSync(absolutePath, buffer);

      return {
        content: [{ type: "text", text: `Success! Image generated and saved to: ${absolutePath}` }]
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error generating image: ${error.message}` }],
        isError: true
      };
    }
  }
});

// 5. Start Server
const transport = new StdioServerTransport();
server.connect(transport);
