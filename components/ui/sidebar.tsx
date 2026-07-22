"use client"

import * as React from "react"

function Sidebar({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <aside
      className={`h-screen w-64 border-r bg-white ${className}`}
      {...props}
    />
  )
}

function SidebarContent({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`flex h-full flex-col ${className}`} {...props} />
}

function SidebarGroup({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`px-3 py-2 ${className}`} {...props} />
}

function SidebarGroupLabel({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 ${className}`}
      {...props}
    />
  )
}

function SidebarGroupContent({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props} />
}

function SidebarMenu({ className = "", ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={`space-y-1 ${className}`} {...props} />
}

function SidebarMenuItem({ className = "", ...props }: React.HTMLAttributes<HTMLLIElement>) {
  return <li className={className} {...props} />
}

interface SidebarMenuButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  isActive?: boolean
}

function SidebarMenuButton({
  className = "",
  children,
  asChild,
  isActive,
  ...props
}: SidebarMenuButtonProps) {
  const classes = `flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors ${
    isActive ? "bg-gray-100 font-medium text-gray-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
  } ${className}`

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(
      children as React.ReactElement<{ className?: string }>,
      {
        className: `${classes} ${(children.props as { className?: string }).className || ""}`,
      }
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
}