"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Sparkles, ArrowRight } from "lucide-react"

interface NewProjectFormProps {
  userId: string
}

export function NewProjectForm({ userId }: NewProjectFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [prompt, setPrompt] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { data, error } = await supabase
        .from("projects")
        .insert({
          user_id: userId,
          title,
          description,
          prompt,
          status: "draft",
        })
        .select()
        .single()

      if (error) throw error

      router.push(`/dashboard/projects/${data.id}`)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-0 bg-white/80 backdrop-blur-sm shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Sparkles className="w-5 h-5 text-blue-600" />
          Project Details
        </CardTitle>
        <CardDescription>Tell us about your app idea and we'll help you build it.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-slate-700">
              Project Title
            </Label>
            <Input
              id="title"
              type="text"
              placeholder="e.g., Task Management App"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/50 border-slate-200 focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-slate-700">
              Short Description
            </Label>
            <Input
              id="description"
              type="text"
              placeholder="Brief description of your app"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-white/50 border-slate-200 focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="prompt" className="text-slate-700">
              Detailed Requirements
            </Label>
            <Textarea
              id="prompt"
              placeholder="Describe your app in detail. What features do you want? Who is it for? How should it work? The more details you provide, the better we can build it for you."
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="bg-white/50 border-slate-200 focus:border-blue-500 min-h-32"
            />
            <p className="text-sm text-slate-500">
              Example: "I want a task management app for small teams. Users should be able to create projects, add
              tasks, assign them to team members, set due dates, and track progress. Include a dashboard with
              analytics."
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              disabled={isLoading}
            >
              {isLoading ? (
                "Creating..."
              ) : (
                <>
                  Create Project
                  <ArrowRight className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
