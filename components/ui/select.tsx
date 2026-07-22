import * as React from "react"

const Select = ({ children, value, onValueChange }: any) => {
  return (
    <div className="relative">
      <select
        className="flex h-10 w-full appearance-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        value={value}
        onChange={(e) => onValueChange && onValueChange(e.target.value)}
      >
        {children}
      </select>
    </div>
  )
}

const SelectTrigger = ({ className, children, ...props }: any) => {
  return <>{children}</>
}

const SelectValue = ({ placeholder, ...props }: any) => {
  return <option value="" disabled hidden>{placeholder}</option>
}

const SelectContent = ({ children, ...props }: any) => {
  return <>{children}</>
}

const SelectItem = ({ className, children, value, ...props }: any) => {
  return <option value={value} {...props}>{children}</option>
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }