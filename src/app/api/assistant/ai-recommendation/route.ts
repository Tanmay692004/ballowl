import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { getCoralContext } from "@/lib/coral-context";

export const runtime = "nodejs";

type RecommendationPayload = {
  recommendation: string;
  reasoning: string;
  nextAction: string;
  sourcesUsed: string[];
};

const SYSTEM_PROMPT = `You are Ball Owl.

You are a personal AI butler.

You receive real context gathered from Coral.

Your job is to identify the single most important recommendation for the user based on the context.

Always ground your reasoning in the provided context.

Never invent tasks, events, preferences, or activity.

Return ONLY valid JSON.

Schema:

{
  "recommendation": string,
  "reasoning": string,
  "nextAction": string
}

No markdown.
No code fences.
No explanations.
No additional text.`;

function safeFallback(): RecommendationPayload {
  return {
    recommendation: "Start your next pending task.",
    reasoning: "AI temporarily unavailable.",
    nextAction: "Open the first pending task.",
    sourcesUsed: ["tasks"],
  };
}


export async function GET() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;

  if (!apiKey) {
    console.error("GEMINI ERROR: No API key was found in process.env.");
    return NextResponse.json(safeFallback());
  }

  try {
    const startTime = Date.now();
    // Fetch all Coral Context in parallel stages (very fast)
    const {
      context,
      pendingTasks,
      nextTask,
      focusStyle,
      eventSoon,
      minutesToNextEvent,
      hasGithubToday,
      hasCodingTask,
      githubAvailable,
    } = await getCoralContext();

    console.log("GOOGLE_GENERATIVE_AI_API_KEY exists:", !!process.env.GOOGLE_GENERATIVE_AI_API_KEY);
    console.log("STEP 1: tasks loaded", context.tasks?.length);
    console.log("STEP 2: preferences loaded", context.preferences?.length);
    console.log("STEP 3: calendar events loaded", context.events?.length);
    console.log("STEP 4: github data loaded", context.github?.events?.length);

    const dbFetchTime = Date.now() - startTime;
    console.log(`Database fetch completed in ${dbFetchTime}ms`);

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.1-flash-lite",
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 512,
        responseMimeType: "application/json",
      },
    });

    const prompt = `Return ONLY valid JSON.

Schema:

{
  "recommendation": string,
  "reasoning": string,
  "nextAction": string
}

No markdown.
No code fences.
No explanations.
No additional text.

Context:
${JSON.stringify(context)}`;

    console.log("STEP 5: prompt constructed");
    console.log("STEP 6: calling Gemini");
    let text = "";
    try {
      const result = await model.generateContent({
        systemInstruction: SYSTEM_PROMPT,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
      text = result.response.text();
      console.log("STEP 7: Gemini responded");
      console.log("RAW GEMINI RESPONSE:");
      console.log(text);
    } catch (geminiError) {
      console.error("GEMINI ERROR calling generateContent:", geminiError);
      throw geminiError;
    }

    // RESPONSE VALIDATION
    const raw = text;
    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      console.error("JSON PARSE FAILURE");
      console.error(raw);
      return NextResponse.json(
        { error: "JSON PARSE FAILURE", raw },
        { status: 500 }
      );
    }

    if (
      !parsed ||
      typeof parsed.recommendation !== "string" ||
      typeof parsed.reasoning !== "string" ||
      typeof parsed.nextAction !== "string"
    ) {
      console.error("JSON PARSE FAILURE");
      console.error(raw);
      return NextResponse.json(
        { error: "JSON VALIDATION FAILURE: missing required fields", raw },
        { status: 500 }
      );
    }

    // Identify which sources actually had data
    const sourcesUsed = ["tasks"]; // Tasks are always present
    if (context.preferences.length > 0) sourcesUsed.push("preferences");
    if (context.events.length > 0) sourcesUsed.push("calendar");
    if (context.github.repositories.length > 0 || context.github.events.length > 0) sourcesUsed.push("github");

    return NextResponse.json({
      recommendation: parsed.recommendation.trim(),
      reasoning: parsed.reasoning.trim(),
      nextAction: parsed.nextAction.trim(),
      sourcesUsed,
    });
  } catch (error) {
    console.error("BALL OWL AI FAILURE");
    console.error(error);
    return NextResponse.json(
      { error: "AI recommendation failed", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}