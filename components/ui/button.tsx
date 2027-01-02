import * as React from "react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "destructive" | "secondary" | "success"
  size?: "default" | "sm" | "lg" | "icon"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant, size, asChild, children, ...props }, ref) => {
    // .ui-btn* live in the components layer (globals.css), so any utility class overrides them.
    const classes = `ui-btn ${size && size !== "default" ? `ui-btn-${size}` : ""} ui-btn-${!variant || variant === "default" ? "primary" : variant} ${className}`

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(
        children as React.ReactElement<{ className?: string }>,
        {
          className: `${classes} ${(children.props as { className?: string }).className || ""}`,
        }
      )
    }

    return (
      <button
        ref={ref}
        className={classes}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }