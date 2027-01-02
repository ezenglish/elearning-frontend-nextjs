"use client"

import * as React from "react"
import { SlidingThumb } from "@/components/ui/SlidingThumb"

interface TabsContextValue {
  baseId: string
  value: string
  onValueChange: (value: string) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function useTabs() {
  const context = React.useContext(TabsContext)
  if (!context) throw new Error("Tabs components must be used within Tabs")
  return context
}

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
}

function Tabs({ defaultValue, value, onValueChange, className = "", children, ...props }: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue || "")
  const baseId = React.useId()
  const currentValue = value ?? internalValue
  const handleValueChange = onValueChange ?? setInternalValue

  return (
    <TabsContext.Provider value={{ baseId, value: currentValue, onValueChange: handleValueChange }}>
      <div className={`w-full ${className}`} {...props}>{children}</div>
    </TabsContext.Provider>
  )
}

/** Arrow keys, Home and End switch tabs; Tab moves on to the content. */
function switchByKey(event: React.KeyboardEvent<HTMLDivElement>) {
  const tabs = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')]
  const index = tabs.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  const last = tabs.length - 1
  const targets: Record<string, number> = {
    ArrowRight: index === last ? 0 : index + 1,
    ArrowLeft: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }
  const next = tabs[targets[event.key]]
  if (!next) return
  event.preventDefault()
  next.focus()
  next.click()
}

function TabsList({ className = "", children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`relative isolate flex min-h-11 w-fit max-w-full items-center overflow-x-auto rounded-xl bg-[#E9EEF5] [scrollbar-width:none] p-1 text-slate-600 ${className}`}
      role="tablist"
      onKeyDown={switchByKey}
      {...props}
    >
      <SlidingThumb />
      {children}
    </div>
  )
}

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

function TabsTrigger({ value, className = "", ...props }: TabsTriggerProps) {
  const { baseId, value: selectedValue, onValueChange } = useTabs()
  const isSelected = selectedValue === value

  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-${value}`}
      tabIndex={isSelected ? 0 : -1}
      aria-selected={isSelected}
      className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 ${
        isSelected ? "bg-white text-primary-hover" : "hover:text-slate-900"
      } ${className}`}
      onClick={() => onValueChange(value)}
      {...props}
    />
  )
}

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

function TabsContent({ value, className = "", ...props }: TabsContentProps) {
  const { baseId, value: selectedValue } = useTabs()
  if (selectedValue !== value) return null
  return (
    <div
      role="tabpanel"
      aria-labelledby={`${baseId}-${value}`}
      className={`mt-4 ${className}`}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }