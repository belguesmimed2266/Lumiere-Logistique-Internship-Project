"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Smartphone, UserCheck, Wrench, AlertTriangle, CheckCircle } from "lucide-react"
import { dashboardApi, assignmentApi, repairApi } from "@/lib/api"
import { cn } from "@/lib/utils"

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalDrivers: 0,
    totalPhones: 0,
    assignedPhones: 0,
    availablePhones: 0,
    phonesUnderRepair: 0,
    activeRepairs: 0,
  })
  const [recentAssignments, setRecentAssignments] = useState([])
  const [activeRepairs, setActiveRepairs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, assignmentsData, repairsData] = await Promise.all([
          dashboardApi.getStats(),
          assignmentApi.getAll(),
          repairApi.getAll(),
        ])

        setStats(statsData)
        setRecentAssignments(assignmentsData.slice(0, 3))
        setActiveRepairs(repairsData.filter((repair) => repair.status === "pending" || repair.status === "in_progress"))
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const statsCards = [
    {
      title: "Total Chauffeurs",
      value: stats.totalDrivers,
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Téléphones Assignés",
      value: stats.assignedPhones,
      icon: UserCheck,
      color: "text-green-500",
    },
    {
      title: "Téléphones Disponibles",
      value: stats.availablePhones,
      icon: Smartphone,
      color: "text-primary",
    },
      {
    title: "Réparations Actives",
    value: activeRepairs.length, // show actual filtered active repairs
    icon: Wrench,
    color: "text-red-500",
}

,
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Chargement...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Tableau de Bord</h1>
        <p className="text-muted-foreground">Vue d'ensemble de la gestion des téléphones</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const IconComponent = stat.icon
          return (
            <Card key={index} className="card-hover border-gray-200 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div
                    className={cn(
                      "h-12 w-12 rounded-lg flex items-center justify-center",
                      stat.color === "text-blue-500" && "bg-blue-50",
                      stat.color === "text-green-500" && "bg-green-50",
                      stat.color === "text-primary" && "bg-orange-50",
                      stat.color === "text-red-500" && "bg-red-50",
                    )}
                  >
                    <IconComponent className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Assignments */}
        <Card className="border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-900">
              <UserCheck className="mr-2 h-5 w-5 text-primary" />
              Affectations Récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAssignments.length > 0 ? (
                recentAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{assignment.driverName}</p>
                      <p className="text-sm text-gray-600">{assignment.phoneModel}</p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Actif
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(assignment.assignmentDate).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Aucune affectation récente</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Repairs */}
        <Card className="border-gray-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-900">
              <Wrench className="mr-2 h-5 w-5 text-primary" />
              Dépannages en Cours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeRepairs.length > 0 ? (
                activeRepairs.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{ticket.phoneModel}</p>
                      <p className="text-sm text-gray-600 truncate max-w-xs">{ticket.issue}</p>
                    </div>
                    <div className="text-right">
                      <Badge
                        className={
                          ticket.status === "pending"
                            ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }
                      >
                       {ticket.status === "pending" ? (
  <AlertTriangle className="mr-1 h-3 w-3" />
) : (
  <Wrench className="mr-1 h-3 w-3" />
)}

                        {ticket.status === "pending" ? "En Attente" : "En Cours"}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(ticket.reportDate).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Aucun dépannage en cours</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 bg-white">
        <CardHeader>
          <CardTitle className="text-gray-900">Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer border border-orange-100">
              <Users className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium text-gray-900">Ajouter un Chauffeur</h3>
              <p className="text-sm text-gray-600">Enregistrer un nouveau chauffeur</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer border border-orange-100">
              <Smartphone className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium text-gray-900">Ajouter un Téléphone</h3>
              <p className="text-sm text-gray-600">Enregistrer un nouveau téléphone</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors cursor-pointer border border-orange-100">
              <UserCheck className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium text-gray-900">Nouvelle Affectation</h3>
              <p className="text-sm text-gray-600">Assigner un téléphone</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  ) 
}
