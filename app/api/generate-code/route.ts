import { generateText } from "ai"
import { groq } from "@ai-sdk/groq"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { projectId, prompt, codeType } = await request.json()

    // Verify authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get project details
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    // Update project status to generating
    await supabase.from("projects").update({ status: "generating" }).eq("id", projectId)

    // Generate code based on type
    const codePrompt = getCodeGenerationPrompt(project, prompt, codeType)

    const { text: generatedCode } = await generateText({
      model: groq("llama-3.1-70b-versatile"),
      prompt: codePrompt,
      maxTokens: 2000,
      temperature: 0.3,
    })

    // Save generated code to project
    const { error: updateError } = await supabase
      .from("projects")
      .update({
        generated_code: generatedCode,
        status: "completed",
      })
      .eq("id", projectId)

    if (updateError) {
      throw new Error("Failed to save generated code")
    }

    return NextResponse.json({
      code: generatedCode,
      message: "Code generated successfully",
    })
  } catch (error) {
    console.error("Code generation error:", error)

    // Update project status to error
    if (request.json) {
      const { projectId } = await request.json()
      const supabase = await createClient()
      await supabase.from("projects").update({ status: "error" }).eq("id", projectId)
    }

    return NextResponse.json({ error: "Failed to generate code" }, { status: 500 })
  }
}

function getCodeGenerationPrompt(
  project: any,
  userPrompt: string,
  codeType: "component" | "full-app" | "api" | "schema",
) {
  const baseContext = `
Project: ${project.title}
Description: ${project.description || "No description"}
Requirements: ${project.prompt || "No requirements"}
User Request: ${userPrompt}
`

  switch (codeType) {
    case "component":
      return `${baseContext}

Generate a React component with TypeScript for this request. Include:
- Proper TypeScript interfaces
- Tailwind CSS styling
- Responsive design
- Accessibility features
- Error handling where appropriate

Provide clean, production-ready code with comments explaining key functionality.`

    case "full-app":
      return `${baseContext}

Generate a complete Next.js application structure for this project. Include:
- Main page component with routing
- Key components and layouts
- TypeScript interfaces
- Tailwind CSS styling
- Basic functionality implementation
- File structure recommendations

Focus on creating a solid foundation that can be extended.`

    case "api":
      return `${baseContext}

Generate Next.js API routes and server actions for this request. Include:
- Proper error handling
- TypeScript types
- Input validation
- Database operations (if needed)
- Authentication checks (if needed)
- RESTful design principles

Provide secure, scalable API code.`

    case "schema":
      return `${baseContext}

Generate database schema and Supabase setup for this project. Include:
- SQL table creation statements
- Row Level Security (RLS) policies
- Proper relationships and constraints
- TypeScript types for the schema
- Example queries

Focus on security and data integrity.`

    default:
      return `${baseContext}

Generate appropriate code for this request. Determine the best approach and provide clean, well-documented code.`
  }
}
