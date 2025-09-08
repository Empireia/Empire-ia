import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { messages, projectId } = await request.json()

    // Verify authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get project details for context
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    // Prepare system prompt with project context
    const systemPrompt = `You are an expert AI assistant helping to build web applications. You are currently working on a project called "${project.title}".

Project Description: ${project.description || "No description provided"}
Original Requirements: ${project.prompt || "No specific requirements provided"}

Your role is to:
1. Help refine and clarify project requirements
2. Suggest features and improvements
3. Generate code snippets and components
4. Provide technical guidance and best practices
5. Help with architecture decisions

Be helpful, concise, and practical. When generating code, use modern React with TypeScript, Tailwind CSS, and Next.js best practices. Always explain your suggestions clearly.`

    // Prepare messages for the AI
    const aiMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map((msg: any) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
    ]

    // Generate response using Groq
    const { text } = await generateText({
      model: groq("llama-3.1-70b-versatile"),
      messages: aiMessages,
      maxTokens: 1000,
      temperature: 0.7,
    })

    return NextResponse.json({ content: text })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
