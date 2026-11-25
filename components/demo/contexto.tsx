"use client"

import { Chat, useChat } from "@ai-sdk/react"
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai"
import { createContext, use, useEffect, useState } from "react"

import { aMensajes, type MensajeUI } from "@/negocio/mensajes"
import { negocio, vistoEn } from "@/negocio/store"

export const CHAT_EN_VIVO = "vivo-chat"
export const LLAMADA_EN_VIVO = "vivo-voz"

export const CLIENTE_EN_VIVO = { nombre: "Cliente en vivo", contacto: "Este celular" }

type Demo = {
  chat: Chat<MensajeUI>
  modeloTexto: string
  modeloVoz: string
  voz: string
  seleccion: string | undefined
  seleccionar: (id: string | undefined) => void
}

const Contexto = createContext<Demo | null>(null)

export function useDemo() {
  const demo = use(Contexto)
  if (!demo) throw new Error("useDemo va dentro de <ProveedorDemo>")
  return demo
}

function crearChat() {
  const chat: Chat<MensajeUI> = new Chat<MensajeUI>({
    id: CHAT_EN_VIVO,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      // Las capacidades se leen al enviar: apagar una en el panel cambia el siguiente turno.
      prepareSendMessagesRequest: ({ messages }) => ({
        body: { messages, capacidades: negocio.leer().capacidades },
      }),
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    onToolCall: ({ toolCall }) => {
      if (toolCall.dynamic) return
      const salida = negocio.ejecutar(
        CHAT_EN_VIVO,
        toolCall.toolName,
        toolCall.input,
        toolCall.toolCallId
      )
      // Sin await: esperar acá traba el chat hasta que termine la respuesta.
      void chat.addToolOutput({
        tool: toolCall.toolName,
        toolCallId: toolCall.toolCallId,
        output: salida as never,
      })
    },
  })
  return chat
}

/** Refleja el chat del celular en el panel, mensaje a mensaje. */
function Reflejo({ chat }: { chat: Chat<MensajeUI> }) {
  const { messages } = useChat({ chat })
  useEffect(() => {
    negocio.reflejar(CHAT_EN_VIVO, {
      canal: "whatsapp",
      cliente: CLIENTE_EN_VIVO,
      mensajes: aMensajes(messages, vistoEn),
    })
  }, [messages])
  return null
}

export function ProveedorDemo({
  children,
  modeloTexto,
  modeloVoz,
  voz,
}: {
  children: React.ReactNode
  modeloTexto: string
  modeloVoz: string
  voz: string
}) {
  const [chat] = useState(crearChat)
  const [seleccion, seleccionar] = useState<string | undefined>()

  // El reloj del negocio avanza solo: las métricas por hora y "hace 3 min" se mantienen al día.
  useEffect(() => {
    const id = setInterval(() => negocio.reloj(), 30_000)
    return () => clearInterval(id)
  }, [])

  return (
    <Contexto value={{ chat, modeloTexto, modeloVoz, voz, seleccion, seleccionar }}>
      <Reflejo chat={chat} />
      {children}
    </Contexto>
  )
}
