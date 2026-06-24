'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  ChevronRight,
  Sparkles,
  Calendar,
  Clock,
  Shield,
  Star,
  Scissors,
  Camera,
  MessageSquare,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react'

const services = [
  { icon: Scissors, title: 'Manutenção', desc: 'Manutenção completa das suas unhas, com muito cuidado e qualidade.' },
  { icon: Sparkles, title: 'Alongamento', desc: 'Alongamento em gel ou fibra de vidro para unhas longas e resistentes.' },
  { icon: Star, title: 'Unha em Gel', desc: 'Unhas em gel com acabamento impecável e durabilidade.' },
  { icon: Shield, title: 'Banho de Gel', desc: 'Banho de gel para fortalecer e dar brilho natural às suas unhas.' },
  { icon: Shield, title: 'Blindagem', desc: 'Proteção extra para unhas fracas com técnica de blindagem.' },
  { icon: Scissors, title: 'Remoção', desc: 'Remoção segura e cuidadosa de alongamentos e unhas em gel.' },
]

const steps = [
  { icon: Sparkles, title: 'Escolha o serviço', desc: 'Navegue pelos serviços disponíveis e escolha o que mais combina com você.' },
  { icon: Calendar, title: 'Selecione o horário', desc: 'Veja a agenda em tempo real e escolha o melhor dia e horário.' },
  { icon: Clock, title: 'Agende e compareça', desc: 'Confirme seu agendamento e receba lembretes. Chegou, é só aproveitar!' },
]

const gallery = [
  { title: 'Francesinha Clássica', desc: 'Elegante e atemporal' },
  { title: 'Unha Decorada', desc: 'Arte personalizada' },
  { title: 'Efeito Espelhado', desc: 'Brilho intenso' },
  { title: 'Unha Stiletto', desc: 'Moderna e ousada' },
]

const prices = [
  { name: 'Manutenção', price: 'R$ 65' },
  { name: 'Alongamento', price: 'R$ 90' },
  { name: 'Unha em Gel', price: 'R$ 80' },
  { name: 'Banho de Gel', price: 'R$ 55' },
  { name: 'Blindagem', price: 'R$ 50' },
  { name: 'Remoção', price: 'R$ 35' },
]

const reviews = [
  { name: 'Ana Clara', text: 'Simplesmente amei! Minhas unhas ficaram lindas e a durabilidade é incrível.', stars: 5 },
  { name: 'Juliana Costa', text: 'Atendimento maravilhoso, ambiente acolhedor e resultado impecável.', stars: 5 },
  { name: 'Marina Silva', text: 'Melhor nail designer da região! Super recomendo o agendamento online.', stars: 5 },
]

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Floating mobile CTA */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden">
        <Link href="/auth/login">
          <Button size="lg" className="rounded-full shadow-lg shadow-pink-600/30 text-base px-8 py-6 animate-float">
            Agende agora
            <ChevronRight className="ml-1 h-5 w-5" />
          </Button>
        </Link>
      </div>

      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-playfair font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              NailFlow
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#servicos" className="text-sm text-zinc-600 hover:text-pink-600 transition-colors">Serviços</Link>
            <Link href="#como-funciona" className="text-sm text-zinc-600 hover:text-pink-600 transition-colors">Como funciona</Link>
            <Link href="#galeria" className="text-sm text-zinc-600 hover:text-pink-600 transition-colors">Galeria</Link>
            <Link href="#precos" className="text-sm text-zinc-600 hover:text-pink-600 transition-colors">Preços</Link>
            <Link href="#depoimentos" className="text-sm text-zinc-600 hover:text-pink-600 transition-colors">Depoimentos</Link>
          </nav>
          <Link href="/auth/login" className="hidden md:block">
            <Button variant="default" size="sm">Entrar</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-pink-50 via-white to-purple-50 pt-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-pink-300/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-purple-300/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-pink-200/10 to-purple-200/10 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-100 text-pink-700 text-sm font-medium mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            Marque seu horário online
          </div>
          <h1 className="font-playfair text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 animate-fade-in-delay-1">
            Transforme suas unhas{' '}
            <span className="bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              em obras de arte
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-600 mb-10 animate-fade-in-delay-2">
            Agende seu horário de forma prática e rápida. Escolha o melhor serviço para você
            e venha viver uma experiência única de beleza e cuidado.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-delay-3">
            <Link href="/auth/login">
              <Button size="lg" className="rounded-full text-base px-10 py-6 shadow-lg shadow-pink-600/25">
                Agende seu Horário
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#servicos">
              <Button variant="outline" size="lg" className="rounded-full text-base px-10 py-6 border-pink-200 text-pink-700 hover:bg-pink-50">
                Ver Serviços
              </Button>
            </Link>
          </div>
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-zinc-500 animate-fade-in-delay-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-pink-500" />
              Agendamento online
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-pink-500" />
              Horários flexíveis
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-pink-500" />
              Profissionais qualificadas
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="servicos" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl sm:text-4xl font-bold mb-4">
              Nossos Serviços
            </h2>
            <p className="max-w-xl mx-auto text-zinc-600">
              Do clássico ao moderno, temos o serviço perfeito para realçar sua beleza.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card
                key={service.title}
                className="group border-pink-100 hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100/50 transition-all duration-300 animate-fade-in cursor-default"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <service.icon className="h-6 w-6 text-pink-600" />
                  </div>
                  <h3 className="font-playfair text-xl font-semibold mb-2">{service.title}</h3>
                  <p className="text-sm text-zinc-600">{service.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-20 sm:py-28 bg-gradient-to-b from-pink-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl sm:text-4xl font-bold mb-4">
              Como Funciona
            </h2>
            <p className="max-w-xl mx-auto text-zinc-600">
              Em apenas 3 passos você garante suas unhas dos sonhos.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[calc(16.67%+2rem)] right-[calc(16.67%+2rem)] h-0.5 bg-gradient-to-r from-pink-300 via-purple-300 to-pink-300" />
            {steps.map((step, index) => (
              <div key={step.title} className="flex flex-col items-center text-center animate-fade-in relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center mb-6 shadow-lg shadow-pink-500/30 relative z-10">
                  <step.icon className="h-7 w-7 text-white" />
                </div>
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-pink-100 text-pink-700 text-sm font-bold mb-3">
                  {index + 1}
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-zinc-600 max-w-xs">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="galeria" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl sm:text-4xl font-bold mb-4">
              Galeria de Trabalhos
            </h2>
            <p className="max-w-xl mx-auto text-zinc-600">
              Veja alguns dos nossos trabalhos realizados com muito carinho e dedicação.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {gallery.map((item, index) => (
              <div
                key={item.title}
                className="group relative aspect-[3/4] rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 overflow-hidden animate-fade-in cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="h-12 w-12 text-pink-300/60" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                  <div>
                    <h3 className="text-white font-semibold">{item.title}</h3>
                    <p className="text-white/80 text-sm">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precos" className="py-20 sm:py-28 bg-gradient-to-b from-white to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl sm:text-4xl font-bold mb-4">
              Tabela de Preços
            </h2>
            <p className="max-w-xl mx-auto text-zinc-600">
              Preços acessíveis com a qualidade que você merece.
            </p>
          </div>
          <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {prices.map((item, index) => (
              <Card
                key={item.name}
                className="border-pink-100 hover:border-pink-300 hover:shadow-lg hover:shadow-pink-100/50 transition-all duration-300 animate-fade-in text-center"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <h3 className="font-playfair text-lg font-semibold mb-3">{item.name}</h3>
                  <div className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    {item.price}
                  </div>
                  <Link href="/auth/login">
                    <Button variant="link" size="sm" className="mt-2">
                      Agendar
                      <ChevronRight className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="depoimentos" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl sm:text-4xl font-bold mb-4">
              O Que Nossas Clientes Dizem
            </h2>
            <p className="max-w-xl mx-auto text-zinc-600">
              A satisfação das nossas clientes é o nosso maior reconhecimento.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((review, index) => (
              <Card
                key={review.name}
                className="border-pink-100 bg-gradient-to-br from-pink-50 to-white animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: review.stars }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-pink-500 text-pink-500" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-600 mb-4 leading-relaxed">
                    &ldquo;{review.text}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-purple-300 flex items-center justify-center text-white font-semibold text-sm">
                      {review.name.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-zinc-800">{review.name}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-pink-600 to-purple-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-playfair text-3xl sm:text-4xl font-bold text-white mb-4">
            Pronta para transformar suas unhas?
          </h2>
          <p className="text-pink-100 mb-8 max-w-lg mx-auto">
            Não perca tempo! Agende agora e venha conhecer um atendimento feito especialmente para você.
          </p>
          <Link href="/auth/login">
            <Button
              size="lg"
              className="rounded-full text-base px-10 py-6 bg-white text-pink-700 hover:bg-pink-50 shadow-lg shadow-black/20"
            >
              Agende seu Horário
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-900 text-zinc-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <h3 className="font-playfair text-xl font-bold text-white mb-4">NailFlow</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Agende seus horários de nail design de forma simples e rápida. Transforme suas unhas em verdadeiras obras de arte.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-white mb-4">Serviços</h4>
              <ul className="space-y-2 text-sm">
                {services.slice(0, 4).map((s) => (
                  <li key={s.title}>
                    <Link href="#servicos" className="text-zinc-400 hover:text-pink-400 transition-colors">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-white mb-4">Contato</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-pink-400" />
                  (11) 99999-8888
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-pink-400" />
                  contato@nailflow.com
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-pink-400" />
                  São Paulo, SP
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-white mb-4">Redes Sociais</h4>
              <div className="flex gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-pink-600 transition-colors"
                >
                  <Camera className="h-5 w-5" />
                </a>
                <a
                  href="https://wa.me/5511999998888"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-pink-600 transition-colors"
                >
                  <MessageSquare className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-zinc-800 text-center text-sm text-zinc-500">
            <p>&copy; {new Date().getFullYear()} NailFlow. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
