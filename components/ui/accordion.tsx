"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionContextValue {
  openItems: string[]
  toggleItem: (value: string) => void
}

const AccordionContext = React.createContext<AccordionContextValue | undefined>(undefined)

interface AccordionProps {
  type?: "single" | "multiple"
  defaultValue?: string | string[]
  children: React.ReactNode
  className?: string
}

export function Accordion({ type = "single", defaultValue, children, className }: AccordionProps) {
  const [openItems, setOpenItems] = React.useState<string[]>(
    defaultValue ? (Array.isArray(defaultValue) ? defaultValue : [defaultValue]) : []
  )

  const toggleItem = React.useCallback((value: string) => {
    setOpenItems((prev) => {
      if (type === "single") {
        return prev.includes(value) ? [] : [value]
      }
      return prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    })
  }, [type])

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div className={cn("space-y-2", className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

interface AccordionItemProps {
  value: string
  children: React.ReactNode
  className?: string
}

export function AccordionItem({ value, children, className }: AccordionItemProps) {
  return (
    <div className={cn("rounded-lg border bg-card", className)} data-value={value}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<{ value?: string }>, { value })
        }
        return child
      })}
    </div>
  )
}

interface AccordionTriggerProps {
  children: React.ReactNode
  value?: string
  className?: string
  onClick?: () => void
}

export function AccordionTrigger({ children, value, className, onClick }: AccordionTriggerProps) {
  const context = React.useContext(AccordionContext)
  if (!context || !value) return null

  const isOpen = context.openItems.includes(value)

  const handleClick = () => {
    context.toggleItem(value)
    onClick?.()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex w-full items-center justify-between p-4 text-left font-medium transition-all hover:bg-muted/50",
        className
      )}
    >
      {children}
      <ChevronDown
        className={cn("h-5 w-5 shrink-0 transition-transform duration-200", isOpen && "rotate-180")}
      />
    </button>
  )
}

interface AccordionContentProps {
  children: React.ReactNode
  value?: string
  className?: string
}

export function AccordionContent({ children, value, className }: AccordionContentProps) {
  const context = React.useContext(AccordionContext)
  if (!context || !value) return null

  const isOpen = context.openItems.includes(value)

  if (!isOpen) return null

  return (
    <div className={cn("overflow-hidden px-4 pb-4", className)}>
      {children}
    </div>
  )
}
