'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Scissors, Clock, DollarSign, Power } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { Service } from '@/types'

export default function AdminServicos() {
  const supabase = createClient()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [saving, setSaving] = useState(false)

  const [formName, setFormName] = useState('')
  const [formDescription, setFormDescription] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formDuration, setFormDuration] = useState('')
  const [formActive, setFormActive] = useState(true)

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('name')
    if (data) setServices(data as Service[])
    setLoading(false)
  }

  const resetForm = () => {
    setFormName('')
    setFormDescription('')
    setFormPrice('')
    setFormDuration('')
    setFormActive(true)
  }

  const openCreate = () => {
    resetForm()
    setCreateOpen(true)
  }

  const openEdit = (service: Service) => {
    setSelectedService(service)
    setFormName(service.name)
    setFormDescription(service.description || '')
    setFormPrice(service.price.toString())
    setFormDuration(service.duration_minutes.toString())
    setFormActive(service.active)
    setEditOpen(true)
  }

  const openDelete = (service: Service) => {
    setSelectedService(service)
    setDeleteOpen(true)
  }

  const handleCreate = async () => {
    if (!formName || !formPrice || !formDuration) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase.from('services').insert({
        name: formName,
        description: formDescription,
        price: parseFloat(formPrice),
        duration_minutes: parseInt(formDuration),
        active: formActive,
      })

      if (error) throw error
      toast.success('Serviço criado com sucesso')
      setCreateOpen(false)
      fetchServices()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao criar serviço'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async () => {
    if (!selectedService || !formName || !formPrice || !formDuration) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase
        .from('services')
        .update({
          name: formName,
          description: formDescription,
          price: parseFloat(formPrice),
          duration_minutes: parseInt(formDuration),
          active: formActive,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedService.id)

      if (error) throw error
      toast.success('Serviço atualizado com sucesso')
      setEditOpen(false)
      fetchServices()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar serviço'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (service: Service) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ active: !service.active, updated_at: new Date().toISOString() })
        .eq('id', service.id)

      if (error) throw error
      toast.success(`Serviço ${service.active ? 'desativado' : 'ativado'}`)
      fetchServices()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao alterar status'
      toast.error(message)
    }
  }

  const handleDelete = async () => {
    if (!selectedService) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', selectedService.id)

      if (error) throw error
      toast.success('Serviço removido com sucesso')
      setDeleteOpen(false)
      fetchServices()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao remover serviço'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Serviços</h1>
          <p className="text-zinc-500 mt-1">Gerencie os serviços oferecidos</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Serviço
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-16">
          <Scissors className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500 mb-4">Nenhum serviço cadastrado</p>
          <Button onClick={openCreate}>Criar Primeiro Serviço</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <Card key={service.id} className={`border-pink-100 hover:shadow-md transition-shadow ${!service.active ? 'opacity-60' : ''}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Scissors className="h-5 w-5 text-pink-600 shrink-0" />
                    <h3 className="font-semibold text-zinc-800 truncate">{service.name}</h3>
                  </div>
                  <Badge variant={service.active ? 'default' : 'secondary'}>
                    {service.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>

                {service.description && (
                  <p className="text-sm text-zinc-500 mb-3 line-clamp-2">{service.description}</p>
                )}

                <div className="flex items-center gap-4 mb-4 text-sm">
                  <span className="flex items-center gap-1 text-zinc-600">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    {formatCurrency(service.price)}
                  </span>
                  <span className="flex items-center gap-1 text-zinc-600">
                    <Clock className="h-4 w-4 text-pink-600" />
                    {service.duration_minutes} min
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-pink-100">
                  <Button variant="ghost" size="sm" onClick={() => handleToggleActive(service)}>
                    <Power className={`h-4 w-4 ${service.active ? 'text-green-600' : 'text-zinc-400'}`} />
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(service)}>
                      <Edit className="h-4 w-4 text-zinc-500" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openDelete(service)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-pink-600" />
              Novo Serviço
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Ex: Alongamento de Gel" />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <textarea
                className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Descrição do serviço..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preço (R$) *</Label>
                <Input type="number" step="0.01" min="0" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} placeholder="0,00" />
              </div>
              <div className="space-y-2">
                <Label>Duração (min) *</Label>
                <Input type="number" min="1" value={formDuration} onChange={(e) => setFormDuration(e.target.value)} placeholder="60" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={formActive} onCheckedChange={setFormActive} />
              <Label className="cursor-pointer">Serviço ativo</Label>
            </div>
            <Button className="w-full" onClick={handleCreate} disabled={saving}>
              {saving ? 'Salvando...' : 'Criar Serviço'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-pink-600" />
              Editar Serviço
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <textarea
                className="w-full min-h-[80px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preço (R$) *</Label>
                <Input type="number" step="0.01" min="0" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Duração (min) *</Label>
                <Input type="number" min="1" value={formDuration} onChange={(e) => setFormDuration(e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={formActive} onCheckedChange={setFormActive} />
              <Label className="cursor-pointer">Serviço ativo</Label>
            </div>
            <Button className="w-full" onClick={handleEdit} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Remover Serviço
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-zinc-600">
            Tem certeza que deseja remover o serviço <strong>{selectedService?.name}</strong>? Esta ação não pode ser desfeita.
          </p>
          <div className="flex gap-3 justify-end mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>
              {saving ? 'Removendo...' : 'Remover'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
