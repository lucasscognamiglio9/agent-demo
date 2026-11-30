"use client"

import { Chat, useChat } from "@ai-sdk/react"
import { registerTools } from "@ui-sdk/react/agent"
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai"
import { createContext, use, useEffect, useRef, useState } from "react"

import { aMensajes, type MensajeUI } from "@/negocio/mensajes"
import { negocio, useDelNegocio, vistoEn } from "@/negocio/store"
import { agente } from "./agente"
import { avisar } from "./avisos"

export const CHAT_EN_VIVO = "vivo-chat"
export const LLAMADA_EN_VIVO = "vivo-voz"

export const CLIENTE_EN_VIVO = {
  nombre: "Cliente en vivo",
  contacto: "Este celular",
}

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
      prepareSendMessagesRequest: ({ messages }) => ({
        body: {
          messages,
          capacidades: negocio.leer().capacidades,
          rubro: negocio.leer().rubro,
        },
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
      avisar(toolCall.toolName, salida)
      // Esperar acá traba el chat hasta que termina la respuesta.
      void chat.addToolOutput({
        tool: toolCall.toolName,
        toolCallId: toolCall.toolCallId,
        output: salida as never,
      })
    },
  })
  return chat
}

function Reflejo({ chat }: { chat: Chat<MensajeUI> }) {
  const { messages, setMessages, stop } = useChat({ chat })
  const rubro = useDelNegocio((e) => e.rubro)
  const anterior = useRef(rubro)
  // Otro rubro es otro negocio: el chat del celular empieza de cero.
  useEffect(() => {
    if (anterior.current !== undefined && anterior.current !== rubro) {
      void stop()
      setMessages([])
    }
    anterior.current = rubro
  }, [rubro, stop, setMessages])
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

  useEffect(() => {
    const id = setInterval(() => negocio.reloj(), 30_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => registerTools(agente, { allow: () => true }), [])

  return (
    <Contexto
      value={{ chat, modeloTexto, modeloVoz, voz, seleccion, seleccionar }}
    >
      <Reflejo chat={chat} />
      {children}
    </Contexto>
  )
}
