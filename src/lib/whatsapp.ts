export interface WhatsAppConfig {
  provider: 'evolution' | 'cloud'
  url: string
  apiKey: string
}

interface WhatsAppMessage {
  to: string
  message: string
}

export async function sendWhatsAppMessage(
  config: WhatsAppConfig,
  { to, message }: WhatsAppMessage
): Promise<{ success: boolean; error?: string }> {
  try {
    if (config.provider === 'evolution') {
      return await sendEvolutionAPI(config, to, message)
    } else {
      return await sendCloudAPI(config, to, message)
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

async function sendEvolutionAPI(
  config: WhatsAppConfig,
  to: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  const response = await fetch(`${config.url}/message/sendText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apiKey': config.apiKey,
    },
    body: JSON.stringify({
      number: to,
      text: message,
    }),
  })

  if (!response.ok) {
    return { success: false, error: `Evolution API error: ${response.statusText}` }
  }

  return { success: true }
}

async function sendCloudAPI(
  config: WhatsAppConfig,
  to: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  const phoneNumberId = config.url.split('/').pop()
  const response = await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to.replace(/\D/g, ''),
        type: 'text',
        text: { body: message },
      }),
    }
  )

  if (!response.ok) {
    return { success: false, error: `Cloud API error: ${response.statusText}` }
  }

  return { success: true }
}

export function generateReminderMessage(
  clientName: string,
  date: string,
  time: string,
  serviceName: string
): string {
  return `Olá ${clientName}.

Lembramos que você possui atendimento agendado amanhã ${date} às ${time}.

Serviço: ${serviceName}.

Nos vemos em breve! 💅`
}

export function generateCancellationMessage(
  clientName: string,
  date: string,
  time: string,
  serviceName: string
): string {
  return `Olá ${clientName}.

Seu atendimento do dia ${date} às ${time} (${serviceName}) foi cancelado.

Se precisar reagendar, acesse nosso site.

Atenciosamente,
Equipe NailFlow 💅`
}
