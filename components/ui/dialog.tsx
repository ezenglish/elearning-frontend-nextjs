"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

interface DialogContextValue {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

function useDialog() {
  const context = React.useContext(DialogContext)
  if (!context) throw new Error("Dialog components must be used within Dialog")
  return context
}

interface DialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function Dialog({ open = false, onOpenChange, children }: DialogProps) {
  return (
    <DialogContext.Provider
      value={{ open, onOpenChange: onOpenChange || (() => {}) }}
    >
      {children}
    </DialogContext.Provider>
  )
}

function DialogTrigger({
  children,
  asChild,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const { open, onOpenChange } = useDialog()

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<
      React.HTMLAttributes<HTMLElement> & { "aria-expanded"?: boolean; "aria-haspopup"?: string }
    >
    return React.cloneElement(child, {
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        child.props.onClick?.(event)
        if (!event.defaultPrevented) onOpenChange(true)
      },
    })
  }

  return (
    <button
      type="button"
      {...props}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onOpenChange(true)
      }}
    >
      {children}
    </button>
  )
}

/** Open dialogs, last one on top. Escape closes only the top one. */
const openDialogs: symbol[] = []
export const hasOpenDialog = () => openDialogs.length > 0

interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

function DialogContent({ className = "", children, ...props }: DialogContentProps) {
  const { open, onOpenChange } = useDialog()
  const panelRef = React.useRef<HTMLDivElement>(null)
  // Callers pass a new function on every render; that must not run the effect below
  // again, which would take the focus out of the field being typed in.
  const onOpenChangeRef = React.useRef(onOpenChange)
  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange
  })

  React.useEffect(() => {
    if (!open) return

    const id = Symbol("dialog")
    openDialogs.push(id)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      if (openDialogs[openDialogs.length - 1] !== id) return
      event.preventDefault()
      onOpenChangeRef.current(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    const frame = window.requestAnimationFrame(() => {
      // A field with autoFocus keeps it.
      if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus({ preventScroll: true })
    })

    return () => {
      openDialogs.splice(openDialogs.indexOf(id), 1)
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4">
      <div
        className="fixed inset-0 bg-slate-900/50"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={`dialog-panel relative z-10 grid max-h-[calc(100dvh-1.5rem)] sm:max-h-[min(calc(100dvh-4rem),42rem)] w-full max-w-[420px] gap-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl outline-none ${className}`}
        {...props}
      >
        {children}
        <button
          type="button"
          aria-label="Đóng"
          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          onClick={() => onOpenChange(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>,
    document.body
  )
}

function DialogHeader({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex flex-col space-y-1 text-left ${className}`} {...props} />
}

function DialogFooter({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`-mx-5 -mb-2 flex flex-col-reverse gap-3 border-t border-border px-5 pt-3 sm:flex-row sm:justify-end ${className}`} {...props} />
}

function DialogTitle({ className = "", ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`pr-8 text-lg font-bold leading-snug text-slate-900 ${className}`} {...props} />
}

function DialogDescription({ className = "", ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`text-sm text-slate-600 ${className}`} {...props} />
}

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
