"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, UserCheck, RotateCcw, CheckCircle } from "lucide-react"
import { assignmentApi, driverApi, phoneApi } from "@/lib/api"

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [drivers, setDrivers] = useState([])
  const [phones, setPhones] = useState([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedDriverId, setSelectedDriverId] = useState("")
  const [selectedPhoneId, setSelectedPhoneId] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [assignmentsData, driversData, phonesData] = await Promise.all([
        assignmentApi.getAll(),
        driverApi.getAll(),
        phoneApi.getAll(),
      ])

      setAssignments(assignmentsData)
      setDrivers(driversData)
      setPhones(phonesData)
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const availablePhones = phones.filter((phone) => phone.status === "available")
  const availableDrivers = drivers.filter(
    (driver) => !assignments.some((assignment) => assignment.driverId === driver.id && assignment.status === "active"),
  )

  const handleAssign = async () => {
    if (!selectedDriverId || !selectedPhoneId) return

    try {
      await assignmentApi.create({
        driverId: selectedDriverId,
        phoneId: selectedPhoneId,
      })

      await fetchData()
      setSelectedDriverId("")
      setSelectedPhoneId("")
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error("Failed to create assignment:", error)
    }
  }

  const handleReturn = async (assignmentId) => {
    try {
      await assignmentApi.return(assignmentId)
      await fetchData()
    } catch (error) {
      console.error("Failed to return assignment:", error)
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-50 text-green-700 border-green-200 inline-flex items-center">
            <CheckCircle className="mr-1 h-3 w-3" />
            Actif
          </Badge>
        )
      case "returned":
        return (
          <Badge className="bg-gray-50 text-gray-700 border-gray-200 inline-flex items-center">
            <RotateCcw className="mr-1 h-3 w-3" />
            Retourné
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const activeAssignments = assignments.filter((a) => a.status === "active").length
  const totalAssignments = assignments.length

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
            <UserCheck className="mr-3 h-8 w-8 text-primary" />
            Gestion des Affectations
          </h1>
          <p className="text-muted-foreground">Assigner et gérer les téléphones aux chauffeurs</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle Affectation
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] bg-white border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-gray-900">Nouvelle Affectation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Sélectionner un Chauffeur</label>
                <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Choisir un chauffeur..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDrivers.map((driver) => (
                      <SelectItem key={driver.id} value={driver.id}>
                        {driver.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Sélectionner un Téléphone</label>
                <Select value={selectedPhoneId} onValueChange={setSelectedPhoneId}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Choisir un téléphone..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePhones.map((phone) => (
                      <SelectItem key={phone.id} value={phone.id}>
                        {phone.brand} {phone.model} - {phone.imei}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleAssign} className="btn-primary" disabled={!selectedDriverId || !selectedPhoneId}>
                  Assigner
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Affectations Actives</p>
                <p className="text-2xl font-bold text-green-600">{activeAssignments}</p>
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
                <p className="text-sm text-gray-600">Total Affectations</p>
                <p className="text-2xl font-bold text-primary">{totalAssignments}</p>
              </div>
              <div className="h-12 w-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <UserCheck className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Téléphones Disponibles</p>
                <p className="text-2xl font-bold text-blue-600">{availablePhones.length}</p>
              </div>
              <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <UserCheck className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 bg-white">
        <CardHeader>
          <CardTitle className="text-gray-900">Historique des Affectations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Chauffeur</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Date d'Affectation</TableHead>
                  <TableHead>Date de Retour</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{assignment.driverName}</TableCell>
                    <TableCell>{assignment.phoneModel}</TableCell>
                    <TableCell>{new Date(assignment.assignmentDate).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>
                      {assignment.returnDate ? new Date(assignment.returnDate).toLocaleDateString("fr-FR") : "-"}
                    </TableCell>
                    <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                    <TableCell>
                      {assignment.status === "active" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReturn(assignment.id)}
                          className="text-orange-500 hover:text-orange-700"
                        >
                          <RotateCcw className="mr-1 h-4 w-4" />
                          Retourner
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
