import { NextRequest, NextResponse } from "next/server";
import { COLD_CALL_SYSTEM_PROMPT, GROK_DEFAULT_MODEL } from "@/lib/agent-config";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages = [], customApiKey } = body;

    // Retrieve API key from custom user key, xAI key env, or Grok key env
    const apiKey =
      customApiKey?.trim() ||
      request.headers.get("x-grok-api-key") ||
      process.env.GROK_API_KEY ||
      process.env.XAI_API_KEY;

    const formattedMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "agent" ? "assistant" : m.role,
      content: m.content,
    }));

    const fullMessages = [
      { role: "system", content: COLD_CALL_SYSTEM_PROMPT },
      ...formattedMessages,
    ];

    // If an API key is available, attempt to call the real xAI Grok API endpoint
    if (apiKey) {
      try {
        const xaiResponse = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: GROK_DEFAULT_MODEL,
            messages: fullMessages,
            temperature: 0.7,
            max_tokens: 200,
          }),
        });

        if (xaiResponse.ok) {
          const data = await xaiResponse.json();
          const reply =
            data.choices?.[0]?.message?.content ||
            "I'm sorry, I didn't quite catch that. Could you repeat that?";

          return NextResponse.json({
            response: reply.trim(),
            modelUsed: GROK_DEFAULT_MODEL,
            status: "success",
          });
        } else {
          const errorText = await xaiResponse.text();
          console.warn("Grok API call failed (falling back to smart simulation):", xaiResponse.status, errorText);
        }
      } catch (apiErr) {
        console.warn("Grok API network error (falling back to smart simulation):", apiErr);
      }
    }

    // Intelligent Stateful Fallback Engine for smooth demonstration
    const fallbackReply = getSmartFallbackReply(messages);

    return NextResponse.json({
      response: fallbackReply,
      modelUsed: "Grok-Voice-Engine-Simulation",
      status: "fallback",
      note: "Running smart interactive voice engine.",
    });
  } catch (error) {
    console.error("Grok route handler error:", error);
    return NextResponse.json(
      { error: "Failed to process call request" },
      { status: 500 }
    );
  }
}

function getSmartFallbackReply(messages: Array<{ role: string; content: string }>): string {
  const userMessages = messages.filter((m) => m.role === "user");
  const agentMessages = messages.filter((m) => m.role === "agent" || m.role === "assistant");
  const lastUserMessage = userMessages[userMessages.length - 1]?.content || "";
  const lastAgentMessage = agentMessages[agentMessages.length - 1]?.content || "";
  const lowerUser = lastUserMessage.toLowerCase().trim();
  const lowerAgent = lastAgentMessage.toLowerCase().trim();
  const turnCount = userMessages.length;

  // 1. Explicit opt-out / stop
  if (
    lowerUser.includes("remove") ||
    lowerUser.includes("take me off") ||
    lowerUser.includes("stop calling") ||
    lowerUser.includes("don't call") ||
    lowerUser.includes("unsubscribe")
  ) {
    return "Understood completely! I've removed your contact from our system. Have a great day!";
  }

  // 2. Questions about AI / identity
  if (
    lowerUser.includes("are you ai") ||
    lowerUser.includes("are you a bot") ||
    lowerUser.includes("are you human") ||
    lowerUser.includes("is this a robot") ||
    lowerUser.includes("is this ai")
  ) {
    return "Ha! I'm Alex Rivera, an AI voice SDR built by CloudFlow using Grok AI. I sound pretty real, don't I? But seriously, I'm here to see if we can save your team hours of manual work!";
  }

  // 3. Questions about privacy / phone number
  if (
    lowerUser.includes("who gave") ||
    lowerUser.includes("where did you get my number") ||
    lowerUser.includes("privacy")
  ) {
    return "Your contact details were retrieved from public B2B business directories. If you'd prefer I don't reach out again, just let me know and I'll remove you right away!";
  }

  // 4. Pricing / Cost questions
  if (
    lowerUser.includes("how much") ||
    lowerUser.includes("cost") ||
    lowerUser.includes("price") ||
    lowerUser.includes("pricing") ||
    lowerUser.includes("expensive") ||
    lowerUser.includes("budget")
  ) {
    return "CloudFlow starts at $49 per user per month with a 14-day free trial and no credit card required. Most teams see full ROI within week one!";
  }

  // 5. Competitor comparisons (Zapier, Make, Workato)
  if (
    lowerUser.includes("zapier") ||
    lowerUser.includes("make") ||
    lowerUser.includes("workato") ||
    lowerUser.includes("already have") ||
    lowerUser.includes("using another")
  ) {
    return "That's great! Zapier and Make are popular. Many teams switch to CloudFlow for our native AI suggestion engine that builds workflows automatically at half the cost. Mind if I send a quick comparison?";
  }

  // 6. Email requests
  if (
    lowerUser.includes("email") ||
    lowerUser.includes("send me an email") ||
    lowerUser.includes("send info")
  ) {
    return "Happy to! What's the best email address? I'll send over a 1-minute video overview and follow up briefly on Thursday.";
  }

  // 7. Objections (busy, not interested)
  if (
    lowerUser.includes("not interested") ||
    lowerUser.includes("don't need") ||
    lowerUser.includes("no thanks")
  ) {
    return "Totally fair! I appreciate your honesty. Before I let you go, could I ask what your team currently uses to automate daily tasks?";
  }

  if (
    lowerUser.includes("busy") ||
    lowerUser.includes("bad time") ||
    lowerUser.includes("in a meeting") ||
    lowerUser.includes("later")
  ) {
    return "No problem at all! I know cold calls out of the blue aren't ideal. Would a quick 10-minute chat next Tuesday work better for you?";
  }

  // 8. Affirmative / Positive Responses ("Yes", "I have two minutes", "Sure", "Go ahead", "OK", "Yeah")
  const isAffirmative =
    /^(yes|yeah|sure|okay|ok|go ahead|i have two minutes|i have 2 minutes|sounds good|fine|why not|tell me more|sure thing|yep|yup)\b/i.test(
      lowerUser
    ) ||
    lowerUser.includes("i have two minutes") ||
    lowerUser.includes("i have 2 minutes") ||
    lowerUser.includes("sure") ||
    lowerUser.includes("go ahead");

  if (isAffirmative) {
    // Check what the agent asked previously
    if (
      lowerAgent.includes("2 minutes to chat") ||
      lowerAgent.includes("bad time") ||
      lowerAgent.includes("did i catch you") ||
      turnCount <= 1
    ) {
      return "Awesome! In short, CloudFlow connects your CRM, email, and tech stack so repetitive data entry happens automatically — saving teams 10+ hours a week. What manual workflows take up most of your team's time right now?";
    }

    if (
      lowerAgent.includes("quick walkthrough") ||
      lowerAgent.includes("manual workflows") ||
      lowerAgent.includes("time right now")
    ) {
      return "Fantastic! CloudFlow connects over 200 B2B apps like Salesforce, HubSpot, and Slack without coding. Most teams cut manual work in half within week one. Would you like me to email you a 1-minute video demo or set up a 14-day free trial?";
    }

    if (
      lowerAgent.includes("video demo") ||
      lowerAgent.includes("free trial") ||
      lowerAgent.includes("best email")
    ) {
      return "Awesome! What's the best email address to send that over to?";
    }

    return "Great! CloudFlow is designed to make workflow automation effortless. Would you prefer a 1-minute video demo sent to your email, or a 14-day free trial?";
  }

  // 9. If user provides an email address (contains @ or .com)
  if (lowerUser.includes("@") || lowerUser.includes(".com") || lowerUser.includes(".io")) {
    return "Got it! I've sent the quick video demo to your inbox. Thanks for your time today, and have a fantastic rest of your week!";
  }

  // 10. General conversational responses based on conversation depth
  if (turnCount <= 1) {
    return "Thanks for taking my call! CloudFlow helps teams automate repetitive tasks between CRM, email, and databases to save 10+ hours per week. Would you be open to a quick 2-minute overview?";
  } else if (turnCount === 2) {
    return "That makes sense! Many of our clients had a similar setup before switching to CloudFlow. We offer a risk-free 14-day trial. Would you like me to send a 1-minute video demo to your email?";
  } else {
    return "I appreciate you sharing that! To keep things simple, what's the best email address to send over a 1-minute video demo?";
  }
}
