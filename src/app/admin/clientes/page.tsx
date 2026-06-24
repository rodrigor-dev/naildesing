'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Search, User, Phone, Mail, CalendarDays, MessageSquare, AlertCircle, StickyNote } from 'lucide-react'
import { formatDate, formatPhone } from '@/lib/utils'
import type { Profile } from '@/types'

interface ClientWithStats extends Profile {
  total_appointments: number
  cancelled_count: number
  last_service?: string
  last_appointment_date?: string
  notes?: string
}

export default function AdminClientes() {
  const supabase = createClient()
  const [clients, setClients] = useState<ClientWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedClient, setSelectedClient] = useState<ClientWithStats | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesText, setNotesText] = useState('')

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    setLoading(true)
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'client')
      .order('name')

    if (!profiles) {
      setLoading(false)
      return
    }

    const clientsWithStats: ClientWithStats[] = []

    for (const profile of profiles as Profile[]) {
      const { count: totalCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('client_id', profile.user_id)

      const { count: cancelledCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('client_id', profile.user_id)
        .eq('status', 'cancelled')

      const { data: lastAppt } = await supabase
        .from('appointments')
        .select('*, service:services(name)')
        .eq('client_id', profile.user_id)
        .order('date', { ascending: false })
        .limit(1)

      let lastService: string | undefined
      let lastDate: string | undefined
      if (lastAppt && lastAppt.length > 0) {
        const apt = lastAppt[0] as any
        lastService = apt.service?.name
        lastDate = apt.date
      }

      clientsWithStats.push({
        ...profile,
        total_appointments: totalCount || 0,
        cancelled_count: cancelledCount || 0,
        last_service: lastService,
        last_appointment_date: lastDate,
      })
    }

    setClients(clientsWithStats)
    setLoading(false)
  }

  const openDetails = (client: ClientWithStats) => {
    setSelectedClient(client)
    setNotesText(client.notes || '')
    setEditingNotes(false)
    setDetailOpen(true)
  }

  const saveNotes = async () => {
    if (!selectedClient) return
    const { error } = await supabase
      .from('profiles')
      .update({ notes: notesText, updated_at: new Date().toISOString() })
      .eq('id', selectedClient.id)

    if (error) {
      toast.error('Erro ao salvar anotações')
    } else {
      toast.success('Anotações salvas')
      setSelectedClient({ ...selectedClient, notes: notesText })
      setEditingNotes(false)
      fetchClients()
    }
  }

  const filteredClients = clients.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Clientes</h1>
        <p className="text-zinc-500 mt-1">Gerencie seus clientes</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <Input
          placeholder="Buscar por nome, email ou telefone..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="text-center py-16">
          <User className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500">Nenhum cliente encontrado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <Card
              key={client.id}
              className="border-pink-100 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => openDetails(client)}
            >
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                    {client.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-zinc-800 truncate">{client.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{client.email}</p>
                  </div>
                </div>
                <div className="space-y-1 text-xs text-zinc-500">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3 w-3 text-pink-500" />
                    <span>{formatPhone(client.phone || '')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-3 w-3 text-pink-500" />
                    <span>{client.total_appointments} agendamento(s)</span>
                  </div>
                  {client.last_service && (
                    <p className="text-xs text-zinc-400 mt-1">
                      Último: {client.last_service}
                      {client.last_appointment_date && ` - ${formatDate(client.last_appointment_date)}`}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={detailOpen} onOpenChange={(open) => { if (!open) { setDetailOpen(false); setSelectedClient(null) }}}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-pink-600" />
              Detalhes do Cliente
            </DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-pink-50 rounded-lg">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-semibold text-lg shrink-0">
                  {selectedClient.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="text-lg font-semibold text-zinc-800">{selectedClient.name}</p>
                  <p className="text-sm text-zinc-500">{selectedClient.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-zinc-50 rounded-lg">
                  <p className="text-xs text-zinc-500 flex items-center gap-1"><Phone className="h-3 w-3" /> Telefone</p>
                  <p className="text-sm font-medium text-zinc-800">{formatPhone(selectedClient.phone || '')}</p>
                </div>
                <div className="p-3 bg-zinc-50 rounded-lg">
                  <p className="text-xs text-zinc-500 flex items-center gap-1"><CalendarDays className="h-3 w-3" /> Total Agendamentos</p>
                  <p className="text-sm font-medium text-zinc-800">{selectedClient.total_appointments}</p>
                </div>
                <div className="p-3 bg-zinc-50 rounded-lg">
                  <p className="text-xs text-zinc-500 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Cancelamentos</p>
                  <p className="text-sm font-medium text-red-600">{selectedClient.cancelled_count}</p>
                </div>
                <div className="p-3 bg-zinc-50 rounded-lg">
                  <p className="text-xs text-zinc-500">Último Serviço</p>
                  <p className="text-sm font-medium text-zinc-800">{selectedClient.last_service || 'Nenhum'}</p>
                </div>
              </div>

              <div className="border-t border-pink-100 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-zinc-700 flex items-center gap-1">
                    <StickyNote className="h-4 w-4 text-pink-600" />
                    Anotações
                  </p>
                  {!editingNotes ? (
                    <Button variant="ghost" size="sm" onClick={() => setEditingNotes(true)}>
                      Editar
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditingNotes(false); setNotesText(selectedClient.notes || '') }}>
                        Cancelar
                      </Button>
                      <Button size="sm" onClick={saveNotes}>
                        Salvar
                      </Button>
                    </div>
                  )}
                </div>
                {editingNotes ? (
                  <textarea
                    className="w-full min-h-[100px] rounded-lg border border-pink-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    placeholder="Adicione anotações sobre este cliente..."
                  />
                ) : (
                  <p className="text-sm text-zinc-600 bg-zinc-50 rounded-lg p-3 min-h-[60px]">
                    {selectedClient.notes || 'Nenhuma anotação.'}
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
