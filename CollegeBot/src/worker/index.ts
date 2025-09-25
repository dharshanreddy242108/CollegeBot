import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { cors } from "hono/cors";
import OpenAI from "openai";
import { SendMessageSchema, ChatMessage, ChatResponse } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Initialize OpenAI
const getOpenAI = (env: Env) => {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey || apiKey === '' || apiKey === 'undefined' || apiKey === 'null') {
    throw new Error("OpenAI API key is not properly configured. Please check your environment variables.");
  }
  
  return new OpenAI({
    apiKey: apiKey,
  });
};

// College bot system prompt
const SYSTEM_PROMPT = `You are CollegeBot, a helpful AI assistant specialized in college and university enquiries. You help prospective students with:

- Admission requirements and deadlines
- Academic programs and majors
- Campus life and facilities
- Tuition fees and financial aid
- Application processes
- Scholarship opportunities
- Course descriptions and requirements
- Career services and placement statistics
- Campus tours and events
- Housing and dormitory information

Provide accurate, helpful, and encouraging responses. If you don't have specific information about a particular college, suggest general guidance and recommend contacting the admissions office directly. Keep responses conversational but informative.`;

// Get chat messages for a session
app.get("/api/chat/:sessionId", async (c) => {
  try {
    const session_id = c.req.param("sessionId");
    
    const messages = await c.env.DB.prepare(
      "SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC"
    ).bind(session_id).all();

    const response: ChatResponse = {
      success: true,
      messages: messages.results as ChatMessage[],
    };

    return c.json(response);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return c.json({ success: false, error: "Failed to fetch messages" }, 500);
  }
});

// Send a message and get AI response
app.post("/api/chat", zValidator("json", SendMessageSchema), async (c) => {
  try {
    const { session_id, message } = c.req.valid("json");
    const openai = getOpenAI(c.env);

    // Create session if it doesn't exist
    await c.env.DB.prepare(
      "INSERT OR IGNORE INTO chat_sessions (session_id) VALUES (?)"
    ).bind(session_id).run();

    // Save user message
    await c.env.DB.prepare(
      "INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)"
    ).bind(session_id, "user", message).run();

    // Get conversation history
    const historyResult = await c.env.DB.prepare(
      "SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC"
    ).bind(session_id).all();

    const conversationHistory = historyResult.results as { role: string; content: string }[];

    // Prepare messages for OpenAI
    const openaiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: SYSTEM_PROMPT },
      ...conversationHistory.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content
      }))
    ];

    // Get AI response
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: openaiMessages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const aiResponse = completion.choices[0].message.content || "I'm sorry, I couldn't generate a response.";

    // Save AI response
    await c.env.DB.prepare(
      "INSERT INTO chat_messages (session_id, role, content) VALUES (?, ?, ?)"
    ).bind(session_id, "assistant", aiResponse).run();

    // Get updated messages
    const updatedMessages = await c.env.DB.prepare(
      "SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC"
    ).bind(session_id).all();

    const response: ChatResponse = {
      success: true,
      messages: updatedMessages.results as ChatMessage[],
    };

    return c.json(response);
  } catch (error) {
    console.error("Error processing chat:", error);
    return c.json({ success: false, error: `Failed to process message: ${error instanceof Error ? error.message : 'Unknown error'}` }, 500);
  }
});

export default app;
