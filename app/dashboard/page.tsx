import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Sparkles, Code, Clock, Users, TrendingUp } from "lucide-react"
import Link from "next/link"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ProjectCard } from "@/components/dashboard/project-card"
import { StatsCard } from "@/components/dashboard/stats-card"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get user projects
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", data.user.id)
    .order("created_at", { ascending: false })

  const totalProjects = projects?.length || 0
  const completedProjects = projects?.filter((p) => p.status === "completed").length || 0
  const draftProjects = projects?.filter((p) => p.status === "draft").length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <DashboardHeader user={data.user} profile={profile} />

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Welcome back, {profile?.full_name || data.user.email?.split("@")[0]}!
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Ready to build something amazing? Let's turn your ideas into apps.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Projects"
            value={totalProjects.toString()}
            icon={<Code className="w-5 h-5" />}
            trend="+12%"
            trendUp={true}
          />
          <StatsCard
            title="Completed"
            value={completedProjects.toString()}
            icon={<TrendingUp className="w-5 h-5" />}
            trend="+8%"
            trendUp={true}
          />
          <StatsCard
            title="In Progress"
            value={draftProjects.toString()}
            icon={<Clock className="w-5 h-5" />}
            trend="2 active"
            trendUp={false}
          />
          <StatsCard
            title="Team Members"
            value="1"
            icon={<Users className="w-5 h-5" />}
            trend="Invite more"
            trendUp={false}
          />
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/dashboard/new-project" className="flex-1">
              <Card className="border-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Plus className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">Create New Project</h3>
                      <p className="text-blue-100">Describe your idea and let AI build it</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card className="border-0 bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-300 cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-1">Browse Templates</h3>
                    <p className="text-slate-600">Start with pre-built templates</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Projects</h2>
            <Link href="/dashboard/projects">
              <Button variant="outline" className="bg-transparent">
                View All
              </Button>
            </Link>
          </div>

          {projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.slice(0, 6).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <Card className="border-0 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No projects yet</h3>
                <p className="text-slate-600 mb-6 max-w-md mx-auto">
                  Start building your first app by describing what you want to create. Our AI will handle the rest.
                </p>
                <Link href="/dashboard/new-project">
                  <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Project
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
