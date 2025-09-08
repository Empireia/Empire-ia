import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ProjectChat } from "@/components/dashboard/project-chat"
import { ProjectSidebar } from "@/components/dashboard/project-sidebar"
import { CodeGenerator } from "@/components/dashboard/code-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ProjectPageProps {
  params: {
    id: string
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get project details
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", data.user.id)
    .single()

  if (projectError || !project) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <DashboardHeader user={data.user} profile={profile} />

      <div className="flex h-[calc(100vh-73px)]">
        <ProjectSidebar project={project} />
        <main className="flex-1 flex flex-col">
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <div className="border-b border-white/20 backdrop-blur-sm bg-white/10 px-6 py-2">
              <TabsList className="bg-white/20">
                <TabsTrigger value="chat" className="data-[state=active]:bg-white/80">
                  AI Chat
                </TabsTrigger>
                <TabsTrigger value="code" className="data-[state=active]:bg-white/80">
                  Code Generator
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="chat" className="flex-1 m-0">
              <ProjectChat project={project} userId={data.user.id} />
            </TabsContent>
            <TabsContent value="code" className="flex-1 m-0 p-6 overflow-y-auto">
              <CodeGenerator project={project} />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
