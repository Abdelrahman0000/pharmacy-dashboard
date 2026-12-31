import type { PropsWithChildren } from 'react'
import { Direction } from '@radix-ui/react-direction'
export function DirectionProvider({ children }: PropsWithChildren) {
  return <Direction.Provider dir="rtl">{children}</Direction.Provider>
}
