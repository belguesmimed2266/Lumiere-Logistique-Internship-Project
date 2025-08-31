"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Wrench, Clock, CheckCircle, AlertTriangle, Settings } from "lucide-react"
import { repairApi, driverApi, phoneApi } from "@/lib/api"

export default function RepairsPage() {
  const [tickets, setTickets] = useState([])
  const [drivers, setDrivers] = useState([])
  const [phones, setPhones] = useState([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    phoneId: "",
    driverId: "",
    issue: "",
  })
  const [updateData, setUpdateData] = useState({
    status: "",
    adminNotes: "",
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ticketsData, driversData, phonesData] = await Promise.all([
        repairApi.getAll(),
        driverApi.getAll(),
        phoneApi.getAll(),
      ])

      setTickets(ticketsData)
      setDrivers(driversData)
      setPhones(phonesData)
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await repairApi.create(formData)
      await fetchData()
      setFormData({ phoneId: "", driverId: "", issue: "" })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error("Failed to create repair ticket:", error)
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedTicket) return

    try {
      await repairApi.update(selectedTicket.id, updateData)
      await fetchData()
      setSelectedTicket(null)
      setUpdateData({ status: "", adminNotes: "" })
      setIsUpdateDialogOpen(false)
    } catch (error) {
      console.error("Failed to update repair ticket:", error)
    }
  }

  const openUpdateDialog = (ticket) => {
    setSelectedTicket(ticket)
    setUpdateData({
      status: ticket.status,
      adminNotes: ticket.adminNotes || "",
    })
    setIsUpdateDialogOpen(true)
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200 inline-flex items-center">
            <Clock className="mr-1 h-3 w-3" />
            En Attente
          </Badge>
        )
      case "in_progress":
        return (
          <Badge className="bg-blue-50 text-blue-700 border-blue-200 inline-flex items-center">
            <Settings className="mr-1 h-3 w-3" />
            En Cours
          </Badge>
        )
      case "completed":
        return (
          <Badge className="bg-green-50 text-green-700 border-green-200 inline-flex items-center">
            <CheckCircle className="mr-1 h-3 w-3" />
            Terminé
          </Badge>
        )
      case "replaced":
        return (
          <Badge className="bg-purple-50 text-purple-700 border-purple-200 inline-flex items-center">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Remplacé
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const statusCounts = {
    pending: tickets.filter((t) => t.status === "pending").length,
    in_progress: tickets.filter((t) => t.status === "in_progress").length,
    completed: tickets.filter((t) => t.status === "completed").length,
    replaced: tickets.filter((t) => t.status === "replaced").length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Chargement...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center">
            <Wrench className="mr-3 h-8 w-8 text-primary" />
            Gestion des Dépannages
          </h1>
          <p className="text-muted-foreground">Suivre et gérer les réparations de téléphones</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau Dépannage
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] bg-white border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-gray-900">Signaler un Nouveau Dépannage</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="driverId">Chauffeur</Label>
                <Select
                  value={formData.driverId}
                  onValueChange={(value) => setFormData({ ...formData, driverId: value })}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Sélectionner un chauffeur..." />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id}>
                        {driver.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="phoneId">Téléphone</Label>
                <Select
                  value={formData.phoneId}
                  onValueChange={(value) => setFormData({ ...formData, phoneId: value })}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Sélectionner un téléphone..." />
                  </SelectTrigger>
                  <SelectContent>
                    {phones.map((phone) => (
                      <SelectItem key={phone.id} value={phone.id}>
                        {phone.brand} {phone.model} - {phone.imei}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="issue">Description du Problème</Label>
                <Textarea
                  id="issue"
                  value={formData.issue}
                  onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                  placeholder="Décrire le problème rencontré..."
                  required
                  className="min-h-20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" className="btn-primary">
                  Signaler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En Attente</p>
                <p className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</p>
              </div>
              <div className="h-12 w-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En Cours</p>
                <p className="text-2xl font-bold text-blue-600">{statusCounts.in_progress}</p>
              </div>
              <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <Settings className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Terminés</p>
                <p className="text-2xl font-bold text-green-600">{statusCounts.completed}</p>
              </div>
              <div className="h-12 w-12 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Remplacés</p>
                <p className="text-2xl font-bold text-purple-600">{statusCounts.replaced}</p>
              </div>
              <div className="h-12 w-12 bg-purple-50 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 bg-white">
        <CardHeader>
          <CardTitle className="text-gray-900">Tickets de Dépannage</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Chauffeur</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Problème</TableHead>
                  <TableHead>Date de Signalement</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Notes Admin</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.driverName}</TableCell>
                    <TableCell>{ticket.phoneModel}</TableCell>
                    <TableCell className="max-w-xs truncate">{ticket.issue}</TableCell>
                    <TableCell>{new Date(ticket.reportDate).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                    <TableCell className="max-w-xs truncate">{ticket.adminNotes || "-"}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => openUpdateDialog(ticket)}>
                        <Settings className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Mettre à Jour le Statut</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Nouveau Statut</Label>
              <Select
                value={updateData.status}
                onValueChange={(value) => setUpdateData({ ...updateData, status: value })}
              >
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">En Attente</SelectItem>
                  <SelectItem value="in_progress">En Cours</SelectItem>
                  <SelectItem value="completed">Terminé</SelectItem>
                  <SelectItem value="replaced">Remplacé</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="adminNotes">Notes Administrateur</Label>
              <Textarea
                id="adminNotes"
                value={updateData.adminNotes}
                onChange={(e) => setUpdateData({ ...updateData, adminNotes: e.target.value })}
                placeholder="Ajouter des notes sur la réparation..."
                className="min-h-20"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setIsUpdateDialogOpen(false)}>
                Annuler
              </Button>
              <Button onClick={handleUpdateStatus} className="btn-primary">
                Mettre à Jour
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
