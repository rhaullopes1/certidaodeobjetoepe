import React from 'react'
import { Body, Button, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  assunto?: string
  corpo?: string
  titulo?: string
  ctaUrl?: string
  ctaLabel?: string
  whatsappUrl?: string
}

const Email = ({ assunto, corpo, titulo, ctaUrl, ctaLabel, whatsappUrl }: Props) => {
  const linhas = (corpo ?? '').split('\n')
  return (
    <Html lang="pt-BR" dir="ltr">
      <Head />
      <Preview>{assunto ?? 'Seu pedido aguarda pagamento'}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>Certidão de Objeto e Pé</Text>
          <Heading style={h1}>{titulo ?? assunto ?? 'Seu pedido aguarda pagamento'}</Heading>
          {linhas.map((linha, i) =>
            linha.trim() === '' ? (
              <Text key={i} style={espaco}>
                &nbsp;
              </Text>
            ) : (
              <Text key={i} style={text}>
                {linha}
              </Text>
            ),
          )}
          {ctaUrl ? (
            <Button href={ctaUrl} style={botao}>
              {ctaLabel ?? 'Concluir pagamento'}
            </Button>
          ) : null}
          {whatsappUrl ? (
            <Text style={text}>
              Ficou com alguma dúvida?{' '}
              <Link href={whatsappUrl} style={linkWa}>
                Fale com nossa equipe por e-mail (respondemos em até 2 horas úteis)
              </Link>
            </Text>
          ) : null}
          <Text style={footer}>
            Se você já pagou, desconsidere este aviso. Pedidos sem pagamento expiram após 7 dias.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    (data?.['assunto'] as string) ?? 'Seu pedido aguarda pagamento',
  displayName: 'Recuperação de pedido pendente',
  previewData: {
    assunto: 'Seu pedido COP2026ABC123 está quase pronto',
    corpo: 'Olá Maria,\n\nSeu pedido COP2026ABC123 ainda aguarda pagamento.\n\nValor do pedido: R$ 247,00\n\nLink: https://certidaodeobjetoepe.org/pedido/COP2026ABC123',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container = { padding: '28px 24px', maxWidth: '600px' }
const brand = {
  fontSize: '13px',
  letterSpacing: '1px',
  color: '#B08D3F',
  margin: '0 0 8px',
  textTransform: 'uppercase' as const,
}
const h1 = { fontSize: '22px', color: '#0B1F3A', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '24px', color: '#233047', margin: '0 0 6px' }
const espaco = { margin: '0 0 10px', fontSize: '6px', lineHeight: '6px' }
const footer = { fontSize: '12px', color: '#6b7280', marginTop: '24px' }
const botao = {
  backgroundColor: '#0B1F3A',
  color: '#ffffff',
  borderRadius: '8px',
  padding: '14px 22px',
  fontSize: '16px',
  fontWeight: 'bold' as const,
  textDecoration: 'none',
  display: 'inline-block',
  margin: '18px 0 14px',
}
const linkWa = { color: '#128C4A', fontWeight: 'bold' as const }
