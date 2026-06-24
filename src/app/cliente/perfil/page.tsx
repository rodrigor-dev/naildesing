'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { useSearchParams, useRouter } from 'next/navigation'
import { User, Phone, Mail, CheckCircle, CalendarDays, AlertCircle } from 'lucide-react'

interface AppointmentStats {
  total: number
  completed: number
  cancelled: number
  upcoming: number
}

export default function PerfilPage() {
  const { user, profile, loading: authLoading, updateProfile, refreshProfile } = useAuth()
  const supabase = createClient()
  const searchParams = useSearchParams()
  const router = useRouter()
  const needsCompletion = searchParams.get('complete') === 'true'

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stats, setStats] = useState<AppointmentStats>({
    total: 0,
    completed: 0,
    cancelled: 0,
    upcoming: 0,
  })
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    if (profile) {
      setName(profile.name || '')
      setPhone(profile.phone || '')
    }
  }, [profile])

  useEffect(() => {
    if (!user) return
    fetchStats()
  }, [user])

  const fetchStats = async () => {
    if (!user) return
    setStatsLoading(true)
    const { data } = await supabase
      .from('appointments')
      .select('status')
      .eq('client_id', user.id)

    if (data) {
      setStats({
        total: data.length,
        completed: data.filter(a => a.status === 'completed').length,
        cancelled: data.filter(a => a.status === 'cancelled').length,
        upcoming: data.filter(a => ['scheduled', 'confirmed'].includes(a.status)).length,
      })
    }
    setStatsLoading(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('O nome é obrigatório')
      return
    }
    if (!phone.trim()) {
      toast.error('O telefone é obrigatório')
      return
    }
    if (needsCompletion && !termsAccepted && !profile?.terms_accepted) {
      toast.error('Você precisa aceitar os termos de uso')
      return
    }

    setSaving(true)
    try {
      const updates: Record<string, unknown> = {
        name: name.trim(),
        phone: phone.trim(),
      }
      if (needsCompletion || !profile?.terms_accepted) {
        updates.terms_accepted = true
        updates.terms_accepted_at = new Date().toISOString()
      }
      await updateProfile(updates as Parameters<typeof updateProfile>[0])
      await refreshProfile?.()
      toast.success(needsCompletion ? 'Cadastro completo com sucesso!' : 'Perfil atualizado com sucesso!')
      if (needsCompletion) {
        router.push('/cliente/agendar')
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar perfil'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
      </div>
    )
  }

  if (!user || !profile) return null

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Meu Perfil</h1>
        <p className="text-zinc-500 mt-1">Gerencie suas informações pessoais</p>
      </div>

      {needsCompletion && (
        <div className="mb-6 p-4 rounded-lg bg-pink-50 border border-pink-200 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-pink-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-pink-800">Complete seu cadastro</p>
            <p className="text-sm text-pink-600">
              Para utilizar a plataforma, preencha seu nome, telefone e aceite os termos de uso.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <User className="h-5 w-5 text-pink-600" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                      id="email"
                      type="email"
                      value={profile.email || ''}
                      className="pl-10 bg-zinc-50 text-zinc-500"
                      readOnly
                      disabled
                    />
                  </div>
                  <p className="text-xs text-zinc-400">O e-mail não pode ser alterado</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Seu nome completo"
                      className="pl-10"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={saving}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-8888"
                      className="pl-10"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 shadow-lg shadow-pink-200"
                  disabled={saving}
                >
                  {saving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-pink-600" />
                Termos e Condições
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.terms_accepted && !needsCompletion ? (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-pink-50">
                  <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center">
                    <CheckCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-800">Termos aceitos</p>
                    {profile.terms_accepted_at && (
                      <p className="text-xs text-zinc-400">
                        Aceito em {new Date(profile.terms_accepted_at).toLocaleDateString('pt-BR')}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                    disabled={saving}
                  />
                  <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                    Aceito os{' '}
                    <a href="/termos" className="text-pink-600 hover:text-pink-700 font-medium underline-offset-4 hover:underline" target="_blank">
                      termos de uso
                    </a>{' '}
                    e{' '}
                    <a href="/privacidade" className="text-pink-600 hover:text-pink-700 font-medium underline-offset-4 hover:underline" target="_blank">
                      política de privacidade
                    </a>{' '}
                    da plataforma
                  </Label>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-pink-100">
            <CardHeader>
              <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-pink-600" />
                Estatísticas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="flex justify-center py-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-pink-600 border-t-transparent" />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-pink-50">
                    <span className="text-sm text-zinc-600">Total</span>
                    <span className="text-lg font-bold text-pink-600">{stats.total}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                    <span className="text-sm text-zinc-600">Agendados</span>
                    <span className="text-lg font-bold text-blue-600">{stats.upcoming}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-50">
                    <span className="text-sm text-zinc-600">Realizados</span>
                    <span className="text-lg font-bold text-green-600">{stats.completed}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-red-50">
                    <span className="text-sm text-zinc-600">Cancelados</span>
                    <span className="text-lg font-bold text-red-600">{stats.cancelled}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
