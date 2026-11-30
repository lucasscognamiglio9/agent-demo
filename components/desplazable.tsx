"use client"

import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import { cn } from "@/lib/cn"

export function Desplazable({
  nombre,
  alFinal,
  className,
  children,
}: {
  nombre: string
  alFinal?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <ScrollArea
      data-variant="flush"
      stickToEnd={alFinal}
      type="hover"
      className={cn("flex-1", className)}
    >
      <ScrollAreaViewport role="region" aria-label={nombre}>
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  )
}
