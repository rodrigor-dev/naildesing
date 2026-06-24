'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CalendarDays, DollarSign, Users, TrendingUp, AlertCircle, CheckCircle, XCircle, Scissors } from 'lucide-react'
import { formatCurrency, formatDate, formatTime, getStatusColor, getStatusLabel } from '@/lib/utils'
import type { DashboardStats, Appointment, Service, Profile } from '@/types'

interface AppointmentWithRelations extends Appointment {
  service: Service
  client: Profile
}

export default function AdminDashboard() {
  const supabase = createClient()
  const [stats, setStats] = useState<DashboardStats>({
    total_appointments_today: 0,
    total_revenue_today: 0,
    total_revenue_month: 0,
    total_clients: 0,
    upcoming_appointments: 0,
    cancelled_appointments: 0,
  })
  const [weeklyData, setWeeklyData] = useState<{ day: string; appointments: number }[]>([])
  const [recentAppointments, setRecentAppointments] = useState<AppointmentWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const today = new Date().toISOString().split('T')[0]
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

      const todayStart = `${today}T00:00:00`
      const todayEnd = `${today}T23:59:59`

      const [
        appointmentsTodayRes,
        revenueTodayRes,
        revenueMonthRes,
        clientsRes,
        upcomingRes,
        cancelledRes,
        weekRes,
        recentRes,
      ] = await Promise.all([
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('date', today).not('status', 'eq', 'cancelled'),
        supabase.from('appointments').select('*, service:services(*)').eq('date', today).in('status', ['completed', 'in_progress']),
        supabase.from('appointments').select('*, service:services(*)').gte('date', startOfMonth).lte('date', today).in('status', ['completed', 'in_progress']),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'client'),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).gte('date', today).in('status', ['scheduled', 'confirmed']),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('date', today).eq('status', 'cancelled'),
        fetchWeeklyData(supabase, today),
        supabase.from('appointments').select('*, service:services(*), client:profiles(*)').order('created_at', { ascending: false }).limit(5),
      ])

      let revenueToday = 0
      if (revenueTodayRes.data) {
        revenueToday = (revenueTodayRes.data as Appointment[]).reduce((sum, apt) => {
          const svc = (apt as any).service as Service
          return sum + (svc?.price || 0)
        }, 0)
      }

      let revenueMonth = 0
      if (revenueMonthRes.data) {
        revenueMonth = (revenueMonthRes.data as Appointment[]).reduce((sum, apt) => {
          const svc = (apt as any).service as Service
          return sum + (svc?.price || 0)
        }, 0)
      }

      setStats({
        total_appointments_today: appointmentsTodayRes.count || 0,
        total_revenue_today: revenueToday,
        total_revenue_month: revenueMonth,
        total_clients: clientsRes.count || 0,
        upcoming_appointments: upcomingRes.count || 0,
        cancelled_appointments: cancelledRes.count || 0,
      })

      if (recentRes.data) {
        setRecentAppointments(recentRes.data as AppointmentWithRelations[])
      }
    } catch {
      setError('Erro ao carregar dados. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }

  const fetchWeeklyData = async (supabase: ReturnType<typeof createClient>, today: string) => {
    const days: { day: string; appointments: number }[] = []
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today + 'T12:00:00')
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const dayName = dayNames[d.getDay()]

      const { count } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('date', dateStr)
        .not('status', 'eq', 'cancelled')

      days.push({ day: dayName, appointments: count || 0 })
    }

    setWeeklyData(days)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
        <p className="text-zinc-600">{error}</p>
        <Button variant="outline" className="mt-4" onClick={fetchData}>Tentar novamente</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Dashboard</h1>
          <p className="text-zinc-500 mt-1">Visão geral do negócio</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData}>
          Atualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-pink-600" />
              Agendamentos Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-800">{stats.total_appointments_today}</p>
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              Receita Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(stats.total_revenue_today)}</p>
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-pink-600" />
              Receita do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-pink-700">{formatCurrency(stats.total_revenue_month)}</p>
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              Total de Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-zinc-800">{stats.total_clients}</p>
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              Próximos Agendamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-700">{stats.upcoming_appointments}</p>
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              Cancelados Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-700">{stats.cancelled_appointments}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-pink-100">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-800">Agendamentos da Semana</CardTitle>
          </CardHeader>
          <CardContent>
            {weeklyData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: '1px solid #fce7f3' }}
                      labelStyle={{ fontWeight: 600 }}
                    />
                    <Bar dataKey="appointments" fill="#db2777" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-zinc-400 py-8">Nenhum dado disponível</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-pink-100">
          <CardHeader>
            <CardTitle className="text-lg text-zinc-800">Agendamentos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {recentAppointments.length === 0 ? (
              <p className="text-center text-zinc-400 py-8">Nenhum agendamento recente</p>
            ) : (
              <div className="space-y-3">
                {recentAppointments.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-zinc-800 truncate">
                        {apt.client?.name || 'Cliente'}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {apt.service?.name} - {formatDate(apt.date)} às {formatTime(apt.start_time)}
                      </p>
                    </div>
                    <Badge className={getStatusColor(apt.status)}>
                      {getStatusLabel(apt.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-800">Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="default" onClick={() => window.location.href = '/admin/agenda'}>
              <CalendarDays className="h-4 w-4 mr-2" />
              Ver Agenda
            </Button>
            <Button variant="secondary" onClick={() => window.location.href = '/admin/clientes'}>
              <Users className="h-4 w-4 mr-2" />
              Gerenciar Clientes
            </Button>
            <Button variant="secondary" onClick={() => window.location.href = '/admin/servicos'}>
              <Scissors className="h-4 w-4 mr-2" />
              Gerenciar Serviços
            </Button>
            <Button variant="outline" onClick={() => window.location.href = '/admin/financeiro'}>
              <DollarSign className="h-4 w-4 mr-2" />
              Ver Financeiro
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
