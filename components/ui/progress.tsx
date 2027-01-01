"use client"

import * as React from "react"

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  indicatorClassName?: string
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className = "", value = 0, indicatorClassName = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        className={`relative h-2 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}
        {...props}
      >
        <div
          // The bar takes the colour of the nearest `data-tone`, unless the caller names one.
          className={`h-full transition-all duration-300 ease-in-out ${
            indicatorClassName.includes("bg-") ? "" : "bg-tone-strong"
          } ${indicatorClassName}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    )
  }
)

Progress.displayName = "Progress"

export { Progress }