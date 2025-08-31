"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Search, Smartphone, Filter } from "lucide-react"
import { phoneApi } from "@/lib/api"

export default function PhonesPage() {
  const [phones, setPhones] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingPhone, setEditingPhone] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    brand: "",
    model: "",
    imei: "",
    purchaseDate: "",
    status: "available",
  })

  useEffect(() => {
    fetchPhones()
  }, [])

  const fetchPhones = async () => {
    try {
      const data = await phoneApi.getAll()
      setPhones(data)
    } catch (error) {
      console.error("Failed to fetch phones:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPhones = phones.filter((phone) => {
    const matchesSearch =
      phone.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phone.imei.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || phone.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status) => {
    switch (status) {
      case "available":
        return <Badge className="bg-green-50 text-green-700 border-green-200">Disponible</Badge>
      case "assigned":
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200">Assigné</Badge>
      case "under_repair":
        return <Badge className="bg-red-50 text-red-700 border-red-200">En Réparation</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingPhone) {
        await phoneApi.update(editingPhone.id, formData)
        setEditingPhone(null)
      } else {
        await phoneApi.create(formData)
      }

      await fetchPhones()

      setFormData({
        brand: "",
        model: "",
        imei: "",
        purchaseDate: "",
        status: "available",
      })
      setIsAddDialogOpen(false)
    } catch (error) {
      console.error("Failed to save phone:", error)
    }
  }

  const handleEdit = (phone) => {
    setEditingPhone(phone)
    setFormData({
      brand: phone.brand,
      model: phone.model,
      imei: phone.imei,
      purchaseDate: phone.purchaseDate,
      status: phone.status,
    })
    setIsAddDialogOpen(true)
  }

  const handleDelete = async (id) => {
    try {
      await phoneApi.delete(id)
      await fetchPhones()
    } catch (error) {
      console.error("Failed to delete phone:", error)
    }
  }

  const resetForm = () => {
    setFormData({
      brand: "",
      model: "",
      imei: "",
      purchaseDate: "",
      status: "available",
    })
    setEditingPhone(null)
  }

  const statusCounts = {
    available: phones.filter((p) => p.status === "available").length,
    assigned: phones.filter((p) => p.status === "assigned").length,
    under_repair: phones.filter((p) => p.status === "under_repair").length,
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
            <Smartphone className="mr-3 h-8 w-8 text-primary" />
            Inventaire des Téléphones
          </h1>
          <p className="text-muted-foreground">Gérer tous les téléphones de l'entreprise</p>
        </div>

        <Dialog
          open={isAddDialogOpen}
          onOpenChange={(open) => {
            setIsAddDialogOpen(open)
            if (!open) resetForm()
          }}
        >
          <DialogTrigger asChild>
            <Button className="btn-primary">
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un Téléphone
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] bg-white border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-gray-900">
                {editingPhone ? "Modifier le Téléphone" : "Ajouter un Nouveau Téléphone"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="brand">Marque</Label>
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    required
                    className="h-10"
                  />
                </div>
                <div>
                  <Label htmlFor="model">Modèle</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    required
                    className="h-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="imei">IMEI</Label>
                <Input
                  id="imei"
                  value={formData.imei}
                  onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                  required
                  className="h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="purchaseDate">Date d'Achat</Label>
                  <Input
                    id="purchaseDate"
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    required
                    className="h-10"
                  />
                </div>
                <div>
                  <Label htmlFor="status">Statut</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Disponible</SelectItem>
                      <SelectItem value="assigned">Assigné</SelectItem>
                      <SelectItem value="under_repair">En Réparation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" className="btn-primary">
                  {editingPhone ? "Modifier" : "Ajouter"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Disponibles</p>
                <p className="text-2xl font-bold text-green-600">{statusCounts.available}</p>
              </div>
              <div className="h-12 w-12 bg-green-50 rounded-lg flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Assignés</p>
                <p className="text-2xl font-bold text-blue-600">{statusCounts.assigned}</p>
              </div>
              <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En Réparation</p>
                <p className="text-2xl font-bold text-red-600">{statusCounts.under_repair}</p>
              </div>
              <div className="h-12 w-12 bg-red-50 rounded-lg flex items-center justify-center">
                <Smartphone className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par marque, modèle ou IMEI..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="available">Disponible</SelectItem>
              <SelectItem value="assigned">Assigné</SelectItem>
              <SelectItem value="under_repair">En Réparation</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-gray-200 bg-white">
        <CardHeader>
          <CardTitle className="text-gray-900">Liste des Téléphones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Marque</TableHead>
                  <TableHead>Modèle</TableHead>
                  <TableHead>IMEI</TableHead>
                  <TableHead>Date d'Achat</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Assigné à</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPhones.map((phone) => (
                  <TableRow key={phone.id}>
                    <TableCell className="font-medium">{phone.brand}</TableCell>
                    <TableCell>{phone.model}</TableCell>
                    <TableCell className="font-mono text-sm">{phone.imei}</TableCell>
                    <TableCell>{new Date(phone.purchaseDate).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{getStatusBadge(phone.status)}</TableCell>
                    <TableCell>{phone.assignedDriverName || "-"}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(phone)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(phone.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
