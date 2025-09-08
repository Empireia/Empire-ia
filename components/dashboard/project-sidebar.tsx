import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Code, ExternalLink, Settings, Download } from "lucide-react"

interface Project {
  id: string
  title: string
  description: string | null
  status: string
  created_at: string
  updated_at: string
}

interface ProjectSidebarProps {
  project: Project
}

export function ProjectSidebar({ project }: ProjectSidebarProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 hover:bg-green-200"
      case "generating":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200"
      case "error":
        return "bg-red-100 text-red-800 hover:bg-red-200"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed"
      case "generating":
        return "Generating"
      case "error":
        return "Error"
      default:
        return "Draft"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="w-80 border-r border-white/20 backdrop-blur-sm bg-white/10 p-6 overflow-y-auto">
      <div className="space-y-6">
        {/* Project Info */}
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-slate-900">{project.title}</CardTitle>
            <Badge variant="secondary" className={getStatusColor(project.status)}>
              {getStatusText(project.status)}
            </Badge>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <p className="text-sm text-slate-600">{project.description || "No description provided"}</p>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4" />
              Created {formatDate(project.created_at)}
            </div>

            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                <ExternalLink className="w-4 h-4 mr-2" />
                Preview App
              </Button>
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                Download Code
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Code className="w-4 h-4 mr-2" />
              View Generated Code
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start">
              <Settings className="w-4 h-4 mr-2" />
              Project Settings
            </Button>
          </CardContent>
        </Card>

        {/* AI Suggestions */}
        <Card className="border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-900">AI Suggestions</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800 font-medium mb-1">Add Authentication</p>
              <p className="text-xs text-blue-600">Secure your app with user login</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <p className="text-sm text-emerald-800 font-medium mb-1">Database Integration</p>
              <p className="text-xs text-emerald-600">Store and manage your data</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-800 font-medium mb-1">Deploy to Production</p>
              <p className="text-xs text-purple-600">Make your app live for users</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
