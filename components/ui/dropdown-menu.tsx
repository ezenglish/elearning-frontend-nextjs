"use client"

import * as React from "react"

interface DropdownMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null)

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) throw new Error("DropdownMenu components must be used within DropdownMenu")
  return context
}

interface DropdownMenuProps {
  children: React.ReactNode
}

function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block text-left">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

interface DropdownMenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

function DropdownMenuTrigger({ children, asChild, ...props }: DropdownMenuTriggerProps) {
  const { open, setOpen } = useDropdownMenu()
  
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onClick?: () => void }>, {
      onClick: () => setOpen(!open)
    })
  }
  
  return (
    <button {...props} onClick={() => setOpen(!open)}>
      {children}
    </button>
  )
}

interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end"
}

function DropdownMenuContent({ className = "", align = "end", children, ...props }: DropdownMenuContentProps) {
  const { open, setOpen } = useDropdownMenu()
  
  if (!open) return null
  
  const alignClass = align === "end" ? "right-0" : align === "start" ? "left-0" : "left-1/2 -translate-x-1/2"
  
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      <div
        className={`absolute z-50 mt-2 min-w-[8rem] overflow-hidden rounded-md border bg-white p-1 shadow-md ${alignClass} ${className}`}
        {...props}
      >
        {children}
      </div>
    </>
  )
}

interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
}

function DropdownMenuItem({ className = "", children, asChild, ...props }: DropdownMenuItemProps) {
  const { setOpen } = useDropdownMenu()
  const classes = `relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-gray-100 focus:bg-gray-100 ${className}`
  
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(
      children as React.ReactElement<{ className?: string; onClick?: () => void }>,
      {
        className: `${classes} ${(children.props as { className?: string }).className || ""}`,
        onClick: () => setOpen(false),
      }
    )
  }

  return (
    <div
      className={classes}
      onClick={() => setOpen(false)}
      {...props}
    >
      {children}
    </div>
  )
}

function DropdownMenuSeparator({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`-mx-1 my-1 h-px bg-gray-200 ${className}`} {...props} />
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}