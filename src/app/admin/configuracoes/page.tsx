'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { Save, Settings, Bell, Building, Shield } from 'lucide-react'

export default function AdminConfiguracoes() {
  const supabase = createClient()
  const { user, profile, updateProfile } = useAuth()

  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [whatsappApiKey, setWhatsappApiKey] = useState('')
  const [savingWhatsapp, setSavingWhatsapp] = useState(false)

  const [businessName, setBusinessName] = useState('')
  const [businessAddress, setBusinessAddress] = useState('')
  const [businessPhone, setBusinessPhone] = useState('')
  const [businessEmail, setBusinessEmail] = useState('')
  const [termsText, setTermsText] = useState('')
  const [savingBusiness, setSavingBusiness] = useState(false)

  useEffect(() => {
    if (profile) {
      setProfileName(profile.name || '')
      setProfilePhone(profile.phone || '')
    }
    fetchSettings()
  }, [profile])

  const fetchSettings = async () => {
    const { data } = await supabase
      .from('settings')
      .select('*')
      .maybeSingle()

    if (data) {
      setWhatsappUrl(data.whatsapp_url || '')
      setWhatsappApiKey(data.whatsapp_api_key || '')
      setBusinessName(data.business_name || '')
      setBusinessAddress(data.business_address || '')
      setBusinessPhone(data.business_phone || '')
      setBusinessEmail(data.business_email || '')
      setTermsText(data.terms_text || '')
    }
  }

  const saveSettings = async (updates: Record<string, unknown>) => {
    const { error } = await supabase
      .from('settings')
      .upsert({ id: 1, ...updates, updated_at: new Date().toISOString() })

    if (error) throw error
  }

  const handleSaveProfile = async () => {
    if (!profileName) {
      toast.error('O nome é obrigatório')
      return
    }
    setSavingProfile(true)
    try {
      await updateProfile({ name: profileName, phone: profilePhone })
      toast.success('Perfil atualizado com sucesso')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao atualizar perfil'
      toast.error(message)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleSaveWhatsapp = async () => {
    setSavingWhatsapp(true)
    try {
      await saveSettings({
        whatsapp_url: whatsappUrl,
        whatsapp_api_key: whatsappApiKey,
      })
      toast.success('Configurações de WhatsApp salvas')
    } catch {
      toast.error('Erro ao salvar configurações')
    } finally {
      setSavingWhatsapp(false)
    }
  }

  const handleSaveBusiness = async () => {
    if (!businessName) {
      toast.error('O nome do negócio é obrigatório')
      return
    }
    setSavingBusiness(true)
    try {
      await saveSettings({
        business_name: businessName,
        business_address: businessAddress,
        business_phone: businessPhone,
        business_email: businessEmail,
        terms_text: termsText,
      })
      toast.success('Informações salvas com sucesso')
    } catch {
      toast.error('Erro ao salvar informações')
    } finally {
      setSavingBusiness(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Configurações</h1>
        <p className="text-zinc-500 mt-1">Gerencie as configurações do sistema</p>
      </div>

      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
            <Settings className="h-5 w-5 text-pink-600" />
            Meu Perfil
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Seu nome" />
          </div>
          <div className="space-y-2">
            <Label>Telefone</Label>
            <Input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="(11) 99999-9999" />
          </div>
          <Button onClick={handleSaveProfile} disabled={savingProfile}>
            {savingProfile ? 'Salvando...' : 'Salvar Perfil'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
            <Bell className="h-5 w-5 text-pink-600" />
            WhatsApp API
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-500">
            Configure a integração com WhatsApp para enviar notificações automáticas aos clientes.
          </p>
          <div className="space-y-2">
            <Label>URL da API</Label>
            <Input
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
              placeholder="https://api.exemplo.com/whatsapp"
            />
          </div>
          <div className="space-y-2">
            <Label>API Key</Label>
            <Input
              type="password"
              value={whatsappApiKey}
              onChange={(e) => setWhatsappApiKey(e.target.value)}
              placeholder="Sua chave de API"
            />
          </div>
          <Button onClick={handleSaveWhatsapp} disabled={savingWhatsapp}>
            {savingWhatsapp ? 'Salvando...' : 'Salvar Configurações'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
            <Building className="h-5 w-5 text-pink-600" />
            Informações do Negócio
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Nome do Negócio *</Label>
            <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="NailFlow Studio" />
          </div>
          <div className="space-y-2">
            <Label>Endereço</Label>
            <Input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} placeholder="Rua, número, bairro" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input value={businessPhone} onChange={(e) => setBusinessPhone(e.target.value)} placeholder="(11) 99999-9999" />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input type="email" value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} placeholder="contato@nailflow.com" />
            </div>
          </div>
          <Button onClick={handleSaveBusiness} disabled={savingBusiness}>
            {savingBusiness ? 'Salvando...' : 'Salvar Informações'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-pink-100">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-800 flex items-center gap-2">
            <Shield className="h-5 w-5 text-pink-600" />
            Termos de Aceite
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-500">
            Texto exibido aos clientes no momento do cadastro para aceitação dos termos.
          </p>
          <div className="space-y-2">
            <Label>Texto dos Termos</Label>
            <textarea
              className="w-full min-h-[150px] rounded-lg border border-input bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-pink-500"
              value={termsText}
              onChange={(e) => setTermsText(e.target.value)}
              placeholder="Ao se cadastrar, você concorda com os termos de uso do NailFlow..."
            />
          </div>
          <Button onClick={handleSaveBusiness} disabled={savingBusiness}>
            {savingBusiness ? 'Salvando...' : 'Salvar Termos'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
