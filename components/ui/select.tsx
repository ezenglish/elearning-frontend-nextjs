import * as React from "react"
import { ChevronDown } from "lucide-react"

const Select = ({ children, value, onValueChange, className = "", ...props }: any) => {
  return (
    <div className="relative">
      <select
        {...props}
        className={`ui-field h-12 appearance-none pr-9 ${className}`}
        value={value}
        onChange={(e) => onValueChange && onValueChange(e.target.value)}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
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
