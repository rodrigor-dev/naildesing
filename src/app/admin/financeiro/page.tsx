'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { toast } from 'sonner'
import { DollarSign, TrendingUp, TrendingDown, Download, CalendarDays } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

type Period = 'today' | 'week' | 'month' | 'year' | 'all'

const COLORS = ['#db2777', '#e11d48', '#f43f5e', '#fb7185', '#fda4af', '#a21caf', '#c026d3', '#d946ef', '#e879f9', '#f0abfc']

interface RevenueEntry {
  date: string
  revenue: number
  count: number
}

interface ServiceRevenue {
  name: string
  value: number
}

interface Transaction {
  id: string
  client_name: string
  service_name: string
  price: number
  date: string
  status: string
}

export default function AdminFinanceiro() {
  const supabase = createClient()
  const [period, setPeriod] = useState<Period>('month')
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalAppointments, setTotalAppointments] = useState(0)
  const [averageTicket, setAverageTicket] = useState(0)
  const [revenueByPeriod, setRevenueByPeriod] = useState<RevenueEntry[]>([])
  const [revenueByService, setRevenueByService] = useState<ServiceRevenue[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [period])

  const getDateRange = (): { start: string; end: string } => {
    const now = new Date()
    const end = now.toISOString().split('T')[0]

    switch (period) {
      case 'today':
        return { start: end, end }
      case 'week': {
        const start = new Date(now)
        start.setDate(start.getDate() - start.getDay())
        return { start: start.toISOString().split('T')[0], end }
      }
      case 'month':
        return {
          start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
          end,
        }
      case 'year':
        return {
          start: new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0],
          end,
        }
      case 'all':
        return { start: '2000-01-01', end }
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const { start, end } = getDateRange()

      const { data: appointments } = await supabase
        .from('appointments')
        .select('*, service:services(*)')
        .gte('date', start)
        .lte('date', end)
        .in('status', ['completed', 'in_progress'])
        .order('date', { ascending: true })

      if (!appointments) {
        setLoading(false)
        return
      }

      let totalRev = 0
      const revenueMap: Record<string, { revenue: number; count: number }> = {}
      const serviceMap: Record<string, number> = {}

      for (const apt of appointments as any[]) {
        const price = apt.service?.price || 0
        totalRev += price

        if (!revenueMap[apt.date]) {
          revenueMap[apt.date] = { revenue: 0, count: 0 }
        }
        revenueMap[apt.date].revenue += price
        revenueMap[apt.date].count += 1

        const serviceName = apt.service?.name || 'Sem serviço'
        serviceMap[serviceName] = (serviceMap[serviceName] || 0) + price
      }

      const revenueData = Object.entries(revenueMap).map(([date, data]) => ({
        date: formatDateShort(date),
        revenue: data.revenue,
        count: data.count,
      }))

      const serviceData = Object.entries(serviceMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)

      setTotalRevenue(totalRev)
      setTotalAppointments(appointments.length)
      setAverageTicket(appointments.length > 0 ? totalRev / appointments.length : 0)
      setRevenueByPeriod(revenueData)
      setRevenueByService(serviceData)

      const tx: Transaction[] = appointments.slice(0, 10).map((apt: any) => ({
        id: apt.id,
        client_name: apt.client?.name || apt.client_id?.slice(0, 8) || 'Cliente',
        service_name: apt.service?.name || 'Serviço',
        price: apt.service?.price || 0,
        date: apt.date,
        status: apt.status,
      }))
      setTransactions(tx)
    } catch {
      // Silent error
    } finally {
      setLoading(false)
    }
  }

  const formatDateShort = (date: string) => {
    const d = new Date(date + 'T12:00:00')
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  }

  const handleExportCSV = () => {
    const rows = [['Data', 'Cliente', 'Serviço', 'Valor', 'Status']]
    for (const tx of transactions) {
      rows.push([tx.date, tx.client_name, tx.service_name, tx.price.toString(), tx.status])
    }
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financeiro-${period}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Arquivo exportado com sucesso')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Financeiro</h1>
          <p className="text-zinc-500 mt-1">Acompanhe suas receitas</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={(v: Period) => setPeriod(v)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Hoje</SelectItem>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mês</SelectItem>
              <SelectItem value="year">Este Ano</SelectItem>
              <SelectItem value="all">Todo Período</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-pink-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  Receita Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-700">{formatCurrency(totalRevenue)}</p>
              </CardContent>
            </Card>
            <Card className="border-pink-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-pink-600" />
                  Total de Atendimentos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-zinc-800">{totalAppointments}</p>
              </CardContent>
            </Card>
            <Card className="border-pink-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-zinc-500 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  Ticket Médio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-700">{formatCurrency(averageTicket)}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-pink-100">
              <CardHeader>
                <CardTitle className="text-lg text-zinc-800">Receita ao Longo do Tempo</CardTitle>
              </CardHeader>
              <CardContent>
                {revenueByPeriod.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={revenueByPeriod}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                        <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" tickFormatter={(v) => `R$${v}`} />
                        <Tooltip
                          contentStyle={{ borderRadius: '8px', border: '1px solid #fce7f3' }}
                          labelStyle={{ fontWeight: 600 }}
                          formatter={(value: any) => [formatCurrency(Number(value)), 'Receita']}
                        />
                        <Bar dataKey="revenue" fill="#db2777" radius={[4, 4, 0, 0]} />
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
                <CardTitle className="text-lg text-zinc-800">Receita por Serviço</CardTitle>
              </CardHeader>
              <CardContent>
                {revenueByService.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={revenueByService}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {revenueByService.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => [formatCurrency(Number(value)), 'Receita']} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-center text-zinc-400 py-8">Nenhum dado disponível</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800">Transações Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <p className="text-center text-zinc-400 py-8">Nenhuma transação encontrada</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-pink-100">
                        <th className="text-left py-3 px-2 text-zinc-500 font-medium">Data</th>
                        <th className="text-left py-3 px-2 text-zinc-500 font-medium">Cliente</th>
                        <th className="text-left py-3 px-2 text-zinc-500 font-medium">Serviço</th>
                        <th className="text-right py-3 px-2 text-zinc-500 font-medium">Valor</th>
                        <th className="text-right py-3 px-2 text-zinc-500 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="border-b border-pink-50 hover:bg-pink-50">
                          <td className="py-3 px-2 text-zinc-700">{formatDate(tx.date)}</td>
                          <td className="py-3 px-2 text-zinc-700">{tx.client_name}</td>
                          <td className="py-3 px-2 text-zinc-700">{tx.service_name}</td>
                          <td className="py-3 px-2 text-right text-zinc-800 font-medium">{formatCurrency(tx.price)}</td>
                          <td className="py-3 px-2 text-right">
                            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
                              tx.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {tx.status === 'completed' ? 'Concluído' : 'Em andamento'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
