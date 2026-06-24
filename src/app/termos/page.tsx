import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="text-pink-600">← Voltar</Button>
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-zinc-800 mb-8">Termos de Uso</h1>
        <div className="prose prose-pink max-w-none space-y-4 text-zinc-600">
          <p>
            Bem-vindo ao NailFlow. Ao utilizar nossa plataforma, você concorda com os seguintes termos e condições.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">1. Uso da Plataforma</h2>
          <p>
            O NailFlow é uma plataforma de agendamento online para serviços de nail design. 
            Você pode utilizar a plataforma para agendar, reagendar e cancelar horários, 
            bem como visualizar seu histórico de atendimentos.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">2. Cadastro</h2>
          <p>
            Para utilizar a plataforma, é necessário criar uma conta fornecendo informações 
            verdadeiras e atualizadas. Você é responsável pela confidencialidade de seus dados de acesso.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">3. Agendamentos</h2>
          <p>
            Os horários agendados devem ser cumpridos. Cancelamentos com menos de 2 horas de 
            antecedência podem estar sujeitos a restrições para novos agendamentos.
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">4. Privacidade</h2>
          <p>
            Seus dados pessoais são tratados de acordo com nossa Política de Privacidade 
            e com a Lei Geral de Proteção de Dados (LGPD).
          </p>
          <h2 className="text-xl font-semibold text-zinc-800 mt-8">5. Disposições Gerais</h2>
          <p>
            O NailFlow se reserva o direito de modificar estes termos a qualquer momento. 
            As alterações serão comunicadas através da plataforma.
          </p>
        </div>
      </div>
    </div>
  )
}
