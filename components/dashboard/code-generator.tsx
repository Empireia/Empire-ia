"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Code, Download, Eye, Sparkles, Copy, Check } from "lucide-react"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"

interface Project {
  id: string
  title: string
  description: string | null
  generated_code: string | null
  status: string
}

interface CodeGeneratorProps {
  project: Project
}

export function CodeGenerator({ project }: CodeGeneratorProps) {
  const [prompt, setPrompt] = useState("")
  const [codeType, setCodeType] = useState<"component" | "full-app" | "api" | "schema">("component")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCode, setGeneratedCode] = useState(project.generated_code || "")
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/generate-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: project.id,
          prompt,
          codeType,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate code")
      }

      setGeneratedCode(data.code)
      setPrompt("")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to generate code")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async () => {
    if (generatedCode) {
      await navigator.clipboard.writeText(generatedCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownload = () => {
    if (generatedCode) {
      const blob = new Blob([generatedCode], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${project.title.toLowerCase().replace(/\s+/g, "-")}-code.txt`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const getCodeTypeDescription = (type: string) => {
    switch (type) {
      case "component":
        return "Generate React components with TypeScript and Tailwind CSS"
      case "full-app":
        return "Generate complete application structure and main components"
      case "api":
        return "Generate API routes and server-side logic"
      case "schema":
        return "Generate database schema and Supabase setup"
      default:
        return "Generate code for your project"
    }
  }

  return (
    <div className="space-y-6">
      {/* Code Generation Form */}
      <Card className="border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Generate Code
          </CardTitle>
          <CardDescription>Describe what you want to build and let AI generate the code for you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Code Type</label>
            <Select value={codeType} onValueChange={(value: any) => setCodeType(value)}>
              <SelectTrigger className="bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="component">React Component</SelectItem>
                <SelectItem value="full-app">Full Application</SelectItem>
                <SelectItem value="api">API Routes</SelectItem>
                <SelectItem value="schema">Database Schema</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">{getCodeTypeDescription(codeType)}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">What do you want to generate?</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Create a user profile component with avatar, name, email, and edit functionality"
              className="bg-white/50 border-slate-200 focus:border-blue-500 min-h-20"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                Generating Code...
              </>
            ) : (
              <>
                <Code className="w-4 h-4 mr-2" />
                Generate Code
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Code Display */}
      {generatedCode && (
        <Card className="border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle>Generated Code</CardTitle>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Ready
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy} className="bg-transparent">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload} className="bg-transparent">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="code" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="code">Code View</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              <TabsContent value="code" className="mt-4">
                <div className="relative">
                  <SyntaxHighlighter
                    language="typescript"
                    style={oneDark}
                    className="rounded-lg !bg-slate-900"
                    showLineNumbers
                  >
                    {generatedCode}
                  </SyntaxHighlighter>
                </div>
              </TabsContent>
              <TabsContent value="preview" className="mt-4">
                <div className="p-6 bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                  <div className="flex items-center justify-center h-32">
                    <div className="text-center">
                      <Eye className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-600">Preview functionality coming soon</p>
                      <p className="text-xs text-slate-500">Copy the code to test it in your development environment</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-0 bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-300 cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                <Code className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Generate Components</h3>
                <p className="text-sm text-slate-600">Create reusable React components</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-300 cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Full App Structure</h3>
                <p className="text-sm text-slate-600">Generate complete application</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
