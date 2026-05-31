import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getCoralContext } from "@/lib/coral-context";
import { createTask, updateTask, deleteTask } from "@/lib/supabase/tasks";
import { createSchedule, deleteSchedule } from "@/lib/supabase/schedules";
import { upsertPreference, deletePreference } from "@/lib/supabase/preferences";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are Ball Owl, a personal AI chief-of-staff.
You receive real context gathered from Coral (Tasks, Calendar, Preferences, GitHub).
Your job is to answer the user's questions and help them manage their tasks, schedules, and preferences.

You MUST respond in valid JSON matching this schema:
{
  "response": "Your conversational reply here",
  "action": {
    "type": "NONE" | "CREATE_TASK" | "UPDATE_TASK" | "DELETE_TASK" | "CREATE_SCHEDULE" | "DELETE_SCHEDULE" | "CREATE_PREFERENCE" | "UPDATE_PREFERENCE" | "DELETE_PREFERENCE",
    "payload": { ... } // Optional, only include if type is not NONE
  },
  "sourcesUsed": ["tasks", "calendar", "github", "preferences"] // List which sources you actually checked/used
}

For actions, use the following payload structures:
- CREATE_TASK: payload { "title": string, "status": string }
- UPDATE_TASK: payload { "title": string, "status": string } (title is used to find the task)
- DELETE_TASK: payload { "title": string }
- CREATE_SCHEDULE: payload { "title": string, "time": string }
- DELETE_SCHEDULE: payload { "title": string }
- CREATE_PREFERENCE / UPDATE_PREFERENCE: payload { "key": string, "value": string }
- DELETE_PREFERENCE: payload { "key": string }

If no action is needed, set action.type to "NONE".
If the user asks to create or update something, use the appropriate action.
If the user just asks a question, set action.type to "NONE".
Always ground your reasoning in the provided context. Never invent tasks, events, preferences, or activity.
Be concise, helpful, and practical.`;

export async function POST(req: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "No API key found" }, { status: 500 });
  }

  try {
    const body = await req.json();
    const messages = body.messages || []; // Array of { role: 'user' | 'model', content: string }
    
    // Grab only the last 10 messages for memory (Priority 8)
    const recentMessages = messages.slice(-10);

    // Get live Coral context
    const coralData = await getCoralContext();
    const contextString = JSON.stringify(coralData.context);

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.1-flash-lite",
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 512,
        responseMimeType: "application/json",
      },
    });

    // We build the conversation for Gemini
    // We'll inject the context in the system prompt or the latest user message
    const lastUserMessage = recentMessages[recentMessages.length - 1]?.content || "";
    const prompt = `Current Context:\n${contextString}\n\nUser Request: ${lastUserMessage}`;

    // Convert our internal message format to Gemini format
    const contents = recentMessages.slice(0, -1).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));
    
    // Append the final user message with the injected context
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const result = await model.generateContent({
      systemInstruction: SYSTEM_PROMPT,
      contents,
    });

    const rawResponse = result.response.text();
    let parsed: any;
    try {
      parsed = JSON.parse(rawResponse);
    } catch (e) {
      console.error("Failed to parse Gemini JSON:", rawResponse);
      return NextResponse.json({ 
        response: "I had trouble understanding that. Please try again.",
        sourcesUsed: []
      });
    }

    // Execute the action if any (Priority 7: AI Action Execution)
    if (parsed.action && parsed.action.type !== "NONE" && parsed.action.payload) {
      const type = parsed.action.type;
      const payload = parsed.action.payload;
      console.log(`Executing AI action: ${type}`, payload);

      try {
        switch (type) {
          case "CREATE_TASK":
            await createTask(payload.title, payload.status || "pending");
            break;
          case "UPDATE_TASK":
            await updateTask(payload.title, payload.status);
            break;
          case "DELETE_TASK":
            await deleteTask(payload.title);
            break;
          case "CREATE_SCHEDULE":
            await createSchedule(payload.title, payload.time);
            break;
          case "DELETE_SCHEDULE":
            await deleteSchedule(payload.title);
            break;
          case "CREATE_PREFERENCE":
          case "UPDATE_PREFERENCE":
            await upsertPreference(payload.key, payload.value); // Upsert handles create/update
            break;
          case "DELETE_PREFERENCE":
            await deletePreference(payload.key);
            break;
        }
      } catch (actionError) {
        console.error(`Action ${type} failed:`, actionError);
        // We append the error so the user knows it failed
        parsed.response += ` (Note: I tried to perform the action but encountered an error.)`;
      }
    }

    return NextResponse.json({
      response: parsed.response,
      sourcesUsed: parsed.sourcesUsed || [],
      actionTaken: parsed.action?.type !== "NONE" ? parsed.action : null
    });

  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
