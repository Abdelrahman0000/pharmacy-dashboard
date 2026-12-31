import type { PropsWithChildren } from 'react'
import { DirectionProvider as RadixDirectionProvider } from '@radix-ui/react-direction'
export function DirectionProvider({ children }: PropsWithChildren) {
  return <RadixDirectionProvider dir="rtl">{children}</RadixDirectionProvider>
}