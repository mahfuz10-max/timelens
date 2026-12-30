'use client'
import * as D from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
export function Dialog({
  children,
  close,
  title,
  wide = false,
}: {
  children: React.ReactNode
  close: () => void
  title: string
  wide?: boolean
}) {
  return (
    <D.Root
      open
      onOpenChange={(o) => {
        if (!o) close()
      }}
    >
      <D.Portal>
        <D.Overlay className="veil" />
        <D.Content aria-describedby={undefined} className={cn('dialog', wide && 'wide')}>
          <div className="between">
            <D.Title>{title}</D.Title>
            <D.Close aria-label="Close" className="round">
              <X />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  )
}
