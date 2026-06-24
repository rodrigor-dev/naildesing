import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="text-pink-600">← Voltar</Button>
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-zinc-800 mb-8">Política de Privacidade</h1>
        <div className="prose prose-pink max-w-none space-y-4 text-zinc-600">
          <p>
            Sua privacidade é importante para nós. Esta política descreve como coletamos, 
            usamos e protegemos suas informações pessoais.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">1. Dados Coletados</h2>
          <p>
            Coletamos nome, e-mail, telefone e dados de agendamento necessários para 
            a prestação dos serviços.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">2. Uso dos Dados</h2>
          <p>
            Seus dados são utilizados exclusivamente para:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Gerenciar seus agendamentos</li>
            <li>Enviar lembretes de atendimento</li>
            <li>Melhorar nossos serviços</li>
            <li>Cumprir obrigações legais</li>
          </ul>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">3. Proteção de Dados</h2>
          <p>
            Implementamos medidas de segurança técnicas e organizacionais para proteger 
            seus dados contra acesso não autorizado, perda ou destruição.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">4. Seus Direitos (LGPD)</h2>
          <p>
            Você tem direito a:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Acessar seus dados pessoais</li>
            <li>Corrigir dados incompletos ou desatualizados</li>
            <li>Solicitar a exclusão de seus dados</li>
            <li>Revogar o consentimento a qualquer momento</li>
            <li>Solicitar a portabilidade dos dados</li>
          </ul>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">5. Contato</h2>
          <p>
            Para exercer seus direitos ou esclarecer dúvidas, entre em contato 
            através do e-mail contato@nailflow.com.
          </p>
        </div>
      </div>
    </div>
  )
}
