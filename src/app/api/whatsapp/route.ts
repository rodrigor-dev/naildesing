import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { to, message, provider, url, apiKey } = body

    if (!to || !message) {
      return NextResponse.json(
        { error: 'Parâmetros "to" e "message" são obrigatórios' },
        { status: 400 }
      )
    }

    const whatsappProvider = provider || process.env.WHATSAPP_PROVIDER || 'evolution'
    const whatsappUrl = url || process.env.WHATSAPP_URL
    const whatsappApiKey = apiKey || process.env.WHATSAPP_API_KEY

    if (!whatsappUrl || !whatsappApiKey) {
      return NextResponse.json(
        { error: 'WhatsApp não configurado. Configure as variáveis de ambiente WHATSAPP_URL e WHATSAPP_API_KEY.' },
        { status: 400 }
      )
    }

    let response: Response

    if (whatsappProvider === 'evolution') {
      response = await fetch(`${whatsappUrl}/message/sendText`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apiKey': whatsappApiKey,
        },
        body: JSON.stringify({
          number: to.replace(/\D/g, ''),
          text: message,
        }),
      })
    } else {
      const phoneNumberId = whatsappUrl.split('/').pop()
      response = await fetch(`https://graph.facebook.com/v18.0/${phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${whatsappApiKey}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to.replace(/\D/g, ''),
          type: 'text',
          text: { body: message },
        }),
      })
    }

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { error: `Erro ao enviar mensagem: ${errorText}` },
        { status: response.status }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: `Erro interno: ${String(error)}` },
      { status: 500 }
    )
  }
}
