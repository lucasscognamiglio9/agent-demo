import { createCn } from "cn/config"

/**
 * `cn` con los tokens propios de app/globals.css, para que al combinar clases no confunda
 * `text-micro` con un color ni `rounded-burbuja` con otra cosa.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["micro", "ui", "cuerpo", "destacado", "cifra"] }],
      rounded: [{ rounded: ["burbuja", "telefono", "pantalla"] }],
    },
  },
})
