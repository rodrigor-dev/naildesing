'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Globe, Apple, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react'

export default function CadastroPage() {
  const router = useRouter()
  const { signInWithGoogle, signInWithApple } = useAuth()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null)

  const validatePhone = (value: string) => {
    const digits = value.replace(/\D/g, '')
    return digits.length >= 10 && digits.length <= 11
  }

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11)
    if (digits.length <= 2) return digits
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value))
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !email || !phone || !password || !confirmPassword) {
      toast.error('Preencha todos os campos')
      return
    }

    if (!validatePhone(phone)) {
      toast.error('Telefone inválido')
      return
    }

    if (password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres')
      return
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem')
      return
    }

    if (!termsAccepted) {
      toast.error('Você precisa aceitar os termos de uso')
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { name, phone },
        },
      })

      if (error) throw error

      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          user_id: data.user.id,
          name,
          email,
          phone: phone.replace(/\D/g, ''),
          role: 'client',
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

        if (profileError) throw profileError
      }

      toast.success('Conta criada com sucesso! Verifique seu e-mail para confirmar.')
      router.push('/auth/login')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao criar conta'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setOauthLoading('google')
    try {
      await signInWithGoogle()
    } catch {
      toast.error('Erro ao fazer login com Google')
      setOauthLoading(null)
    }
  }

  const handleAppleLogin = async () => {
    setOauthLoading('apple')
    try {
      await signInWithApple()
    } catch {
      toast.error('Erro ao fazer login com Apple')
      setOauthLoading(null)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-pink-50 via-white to-purple-50 py-10">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-pink-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-200/30 blur-3xl" />
      </div>

      <div className="animate-fade-in w-full max-w-md px-4 relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 mb-4 shadow-lg shadow-pink-200">
            <span className="text-2xl font-bold text-white">N</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent font-serif">
            NailFlow
          </h1>
          <p className="text-muted-foreground mt-2">Crie sua conta e agende seu horário</p>
        </div>

        <Card className="border-pink-100 shadow-xl shadow-pink-100/50">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl text-pink-900">Criar conta</CardTitle>
            <CardDescription>Preencha seus dados para se cadastrar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Seu nome"
                    className="pl-10"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    className="pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    className="pl-10"
                    value={phone}
                    onChange={handlePhoneChange}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Repita a senha"
                    className="pl-10"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 pt-1">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                  disabled={loading}
                />
                <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
                  Aceito os{' '}
                  <Link href="/termos" className="text-pink-600 hover:text-pink-700 font-medium underline-offset-4 hover:underline">
                    termos de uso
                  </Link>{' '}
                  e{' '}
                  <Link href="/privacidade" className="text-pink-600 hover:text-pink-700 font-medium underline-offset-4 hover:underline">
                    política de privacidade
                  </Link>
                </Label>
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 shadow-lg shadow-pink-200" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Criando conta...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Criar conta <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">ou continue com</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="border-pink-200 hover:bg-pink-50 hover:border-pink-300"
                onClick={handleGoogleLogin}
                disabled={oauthLoading !== null}
              >
                {oauthLoading === 'google' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-pink-600 border-t-transparent" />
                ) : (
                  <Globe className="h-4 w-4" />
                )}
                <span className="ml-2">Google</span>
              </Button>
              <Button
                variant="outline"
                className="border-pink-200 hover:bg-pink-50 hover:border-pink-300"
                onClick={handleAppleLogin}
                disabled={oauthLoading !== null}
              >
                {oauthLoading === 'apple' ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-pink-600 border-t-transparent" />
                ) : (
                  <Apple className="h-4 w-4" />
                )}
                <span className="ml-2">Apple</span>
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Já tem conta?{' '}
              <Link href="/auth/login" className="text-pink-600 hover:text-pink-700 font-medium underline-offset-4 hover:underline">
                Faça login
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
