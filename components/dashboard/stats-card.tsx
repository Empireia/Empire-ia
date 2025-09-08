import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"
import type { ReactNode } from "react"

interface StatsCardProps {
  title: string
  value: string
  icon: ReactNode
  trend: string
  trendUp: boolean
}

export function StatsCard({ title, value, icon, trend, trendUp }: StatsCardProps) {
  return (
    <Card className="border-0 bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
          </div>
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white">
            {icon}
          </div>
        </div>
        <div className="flex items-center mt-4">
          {trendUp ? (
            <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
          ) : (
            <TrendingDown className="w-4 h-4 text-slate-500 mr-1" />
          )}
          <span className={`text-sm ${trendUp ? "text-green-600" : "text-slate-500"}`}>{trend}</span>
        </div>
      </CardContent>
    </Card>
  )
}
