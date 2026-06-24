'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Clock, Plus, Trash2, CalendarDays, Sun, Moon, X } from 'lucide-react'
import { getDayName } from '@/lib/utils'
import type { BusinessHours, BlockedDate } from '@/types'

export default function AdminHorarios() {
  const supabase = createClient()
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([])
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [savingDay, setSavingDay] = useState<number | null>(null)

  const [blockedDialogOpen, setBlockedDialogOpen] = useState(false)
  const [blockedDate, setBlockedDate] = useState('')
  const [blockedAllDay, setBlockedAllDay] = useState(true)
  const [blockedStart, setBlockedStart] = useState('09:00')
  const [blockedEnd, setBlockedEnd] = useState('10:00')
  const [blockedReason, setBlockedReason] = useState('')
  const [addingBlocked, setAddingBlocked] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [hoursRes, blockedRes] = await Promise.all([
      supabase.from('business_hours').select('*').order('day_of_week'),
      supabase.from('blocked_dates').select('*').order('date', { ascending: false }),
    ])

    if (hoursRes.data) {
      setBusinessHours(hoursRes.data as BusinessHours[])
    }
    if (blockedRes.data) {
      setBlockedDates(blockedRes.data as BlockedDate[])
    }
    setLoading(false)
  }

  const handleToggleDay = async (day: BusinessHours) => {
    setSavingDay(day.day_of_week)
    try {
      const { error } = await supabase
        .from('business_hours')
        .update({ is_open: !day.is_open, updated_at: new Date().toISOString() })
        .eq('id', day.id)

      if (error) throw error
      setBusinessHours(prev =>
        prev.map(h => h.id === day.id ? { ...h, is_open: !h.is_open } : h)
      )
      toast.success(`${getDayName(day.day_of_week)} ${day.is_open ? 'fechado' : 'aberto'}`)
    } catch {
      toast.error('Erro ao alterar dia')
    } finally {
      setSavingDay(null)
    }
  }

  const handleUpdateHours = async (day: BusinessHours, field: 'open_time' | 'close_time' | 'lunch_start' | 'lunch_end', value: string) => {
    try {
      const { error } = await supabase
        .from('business_hours')
        .update({ [field]: value, updated_at: new Date().toISOString() })
        .eq('id', day.id)

      if (error) throw error
      setBusinessHours(prev =>
        prev.map(h => h.id === day.id ? { ...h, [field]: value } : h)
      )
    } catch {
      toast.error('Erro ao atualizar horário')
    }
  }

  const handleAddBlockedDate = async () => {
    if (!blockedDate || !blockedReason) {
      toast.error('Preencha todos os campos')
      return
    }

    setAddingBlocked(true)
    try {
      const { error } = await supabase.from('blocked_dates').insert({
        date: blockedDate,
        is_all_day: blockedAllDay,
        start_time: blockedAllDay ? null : blockedStart,
        end_time: blockedAllDay ? null : blockedEnd,
        reason: blockedReason,
      })

      if (error) throw error
      toast.success('Data bloqueada adicionada')
      setBlockedDialogOpen(false)
      setBlockedDate('')
      setBlockedReason('')
      setBlockedAllDay(true)
      fetchData()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao bloquear data'
      toast.error(message)
    } finally {
      setAddingBlocked(false)
    }
  }

  const handleRemoveBlockedDate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('blocked_dates')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast.success('Data bloqueada removida')
      fetchData()
    } catch {
      toast.error('Erro ao remover data')
    }
  }

  const defaultDays = Array.from({ length: 7 }, (_, i) => i)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Horários</h1>
          <p className="text-zinc-500 mt-1">Configure os horários de funcionamento</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : (
        <>
          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <Clock className="h-5 w-5 text-pink-600" />
                Dias da Semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {defaultDays.map((dayIndex) => {
                  const day = businessHours.find(h => h.day_of_week === dayIndex)
                  const dayName = getDayName(dayIndex)
                  const isOpen = day?.is_open ?? false
                  const openTime = day?.open_time || '09:00'
                  const closeTime = day?.close_time || '18:00'
                  const lunchStart = day?.lunch_start || '12:00'
                  const lunchEnd = day?.lunch_end || '13:00'

                  return (
                    <div key={dayIndex} className="flex flex-wrap items-center gap-3 p-4 bg-pink-50 rounded-lg">
                      <div className="w-24 shrink-0">
                        <span className="text-sm font-medium text-zinc-800">{dayName}</span>
                      </div>
                      <Switch
                        checked={isOpen}
                        onCheckedChange={() => day && handleToggleDay(day)}
                        disabled={savingDay === dayIndex || !day}
                      />
                      {isOpen && day && (
                        <>
                          <div className="flex items-center gap-2 ml-2">
                            <Label className="text-xs text-zinc-500">Abre</Label>
                            <Input
                              type="time"
                              value={openTime}
                              onChange={(e) => handleUpdateHours(day, 'open_time', e.target.value)}
                              className="w-24 h-8 text-xs"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-zinc-500">Fecha</Label>
                            <Input
                              type="time"
                              value={closeTime}
                              onChange={(e) => handleUpdateHours(day, 'close_time', e.target.value)}
                              className="w-24 h-8 text-xs"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-zinc-500">Almoço</Label>
                            <Input
                              type="time"
                              value={lunchStart}
                              onChange={(e) => handleUpdateHours(day, 'lunch_start', e.target.value)}
                              className="w-20 h-8 text-xs"
                            />
                            <span className="text-xs text-zinc-400">-</span>
                            <Input
                              type="time"
                              value={lunchEnd}
                              onChange={(e) => handleUpdateHours(day, 'lunch_end', e.target.value)}
                              className="w-20 h-8 text-xs"
                            />
                          </div>
                        </>
                      )}
                      {!isOpen && (
                        <span className="text-sm text-zinc-400 ml-2">Fechado</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-pink-100">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-pink-600" />
                Datas Bloqueadas
              </CardTitle>
              <Dialog open={blockedDialogOpen} onOpenChange={setBlockedDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Bloquear Data
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-sm">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <CalendarDays className="h-5 w-5 text-pink-600" />
                      Bloquear Data
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Data *</Label>
                      <Input
                        type="date"
                        value={blockedDate}
                        onChange={(e) => setBlockedDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={blockedAllDay} onCheckedChange={setBlockedAllDay} />
                      <Label className="cursor-pointer">Dia inteiro</Label>
                    </div>
                    {!blockedAllDay && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Início</Label>
                          <Input type="time" value={blockedStart} onChange={(e) => setBlockedStart(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Fim</Label>
                          <Input type="time" value={blockedEnd} onChange={(e) => setBlockedEnd(e.target.value)} />
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label>Motivo *</Label>
                      <Input
                        value={blockedReason}
                        onChange={(e) => setBlockedReason(e.target.value)}
                        placeholder="Ex: Feriado"
                      />
                    </div>
                    <Button className="w-full" onClick={handleAddBlockedDate} disabled={addingBlocked}>
                      {addingBlocked ? 'Adicionando...' : 'Bloquear Data'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {blockedDates.length === 0 ? (
                <p className="text-center text-zinc-400 py-8">Nenhuma data bloqueada</p>
              ) : (
                <div className="space-y-2">
                  {blockedDates.map((bd) => (
                    <div key={bd.id} className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <CalendarDays className="h-4 w-4 text-pink-600 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-zinc-800">
                            {new Date(bd.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {bd.is_all_day ? 'Dia inteiro' : `${bd.start_time?.slice(0, 5)} - ${bd.end_time?.slice(0, 5)}`}
                            {bd.reason && ` - ${bd.reason}`}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveBlockedDate(bd.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
