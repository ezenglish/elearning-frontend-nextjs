"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePortalPosition, type PortalAlign } from "@/hooks/usePortalPosition";

type DropdownMenuContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  menuId: string;
  triggerId: string;
};

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null);

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext);
  if (!context) throw new Error("DropdownMenu components must be used within DropdownMenu");
  return context;
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined | null>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<T | null>).current = node;
      }
    }
  };
}

interface DropdownMenuProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keeps the trigger and portaled content open while either is hovered. */
  hover?: boolean;
}

function DropdownMenu({
  children,
  open: controlledOpen,
  onOpenChange,
  hover = false,
}: DropdownMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const baseId = React.useId();

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const setOpen = React.useCallback<React.Dispatch<React.SetStateAction<boolean>>>(
    (value) => {
      const next =
        typeof value === "function"
          ? (value as (previous: boolean) => boolean)(open)
          : value;
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange, open]
  );

  const onHoverEnter = React.useCallback(() => {
    if (!hover) return;
    clearCloseTimer();
    setOpen(true);
  }, [clearCloseTimer, hover, setOpen]);

  const onHoverLeave = React.useCallback(() => {
    if (!hover) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
    }, 120);
  }, [clearCloseTimer, hover, setOpen]);

  React.useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const value = React.useMemo<DropdownMenuContextValue>(
    () => ({
      open,
      setOpen,
      onHoverEnter,
      onHoverLeave,
      triggerRef,
      contentRef,
      menuId: `${baseId}-menu`,
      triggerId: `${baseId}-trigger`,
    }),
    [open, setOpen, onHoverEnter, onHoverLeave, baseId]
  );

  return (
    <DropdownMenuContext.Provider value={value}>
      <div className="inline-block text-left">{children}</div>
    </DropdownMenuContext.Provider>
  );
}

interface DropdownMenuTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

type TriggerChildProps = React.HTMLAttributes<HTMLElement> & {
  ref?: React.Ref<HTMLElement>;
  "aria-expanded"?: boolean;
  "aria-haspopup"?: React.AriaAttributes["aria-haspopup"];
  "aria-controls"?: string;
  id?: string;
};

function DropdownMenuTrigger({
  children,
  asChild,
  onClick,
  onPointerEnter,
  onPointerLeave,
  ...props
}: DropdownMenuTriggerProps) {
  const {
    open,
    setOpen,
    onHoverEnter,
    onHoverLeave,
    triggerRef,
    menuId,
    triggerId,
  } = useDropdownMenu();

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<TriggerChildProps>;
    const childProps = child.props;

    return React.cloneElement(child, {
      ...childProps,
      ref: mergeRefs<HTMLElement>(triggerRef as React.Ref<HTMLElement>, childProps.ref),
      id: childProps.id ?? triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": open ? menuId : undefined,
      onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
        childProps.onPointerEnter?.(event);
        onHoverEnter();
      },
      onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
        childProps.onPointerLeave?.(event);
        onHoverLeave();
      },
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        childProps.onClick?.(event);
        if (event.defaultPrevented) return;
        setOpen((previous) => !previous);
      },
    });
  }

  return (
    <button
      {...props}
      type={props.type ?? "button"}
      id={props.id ?? triggerId}
      ref={mergeRefs<HTMLElement>(triggerRef as React.Ref<HTMLElement>)}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        onHoverEnter();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        onHoverLeave();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setOpen((previous) => !previous);
      }}
    >
      {children}
    </button>
  );
}

interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  align?: PortalAlign;
}

function DropdownMenuContent({
  className = "",
  align = "end",
  children,
  style,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  ...props
}: DropdownMenuContentProps) {
  const {
    open,
    setOpen,
    onHoverEnter,
    onHoverLeave,
    triggerRef,
    contentRef,
    menuId,
  } = useDropdownMenu();
  const [mounted, setMounted] = React.useState(false);
  const positionStyle = usePortalPosition({
    open: open && mounted,
    triggerRef,
    contentRef,
    align,
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (contentRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen, triggerRef, contentRef]);

  React.useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      const firstItem = contentRef.current?.querySelector<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])'
      );
      firstItem?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, contentRef]);

  if (!open || !mounted || typeof document === "undefined") return null;

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const items = Array.from(
      contentRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"])'
      ) ?? []
    );
    if (items.length === 0) return;

    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown") nextIndex = currentIndex >= items.length - 1 ? 0 : currentIndex + 1;
    else if (event.key === "ArrowUp") nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      items[nextIndex]?.focus({ preventScroll: true });
    }
  };

  return createPortal(
    <div
      {...props}
      ref={contentRef}
      id={menuId}
      role="menu"
      aria-orientation="vertical"
      style={{ ...positionStyle, ...style }}
      onKeyDown={handleMenuKeyDown}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        onHoverEnter();
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        onHoverLeave();
      }}
      className={`fixed z-[120] min-w-48 rounded-xl border border-border bg-white p-1.5 text-slate-900 shadow-lg ${className}`}
    >
      {children}
    </div>,
    document.body
  );
}

interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean;
  disabled?: boolean;
}

type MenuItemChildProps = React.HTMLAttributes<HTMLElement> & {
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  className?: string;
  role?: string;
  tabIndex?: number;
  "aria-disabled"?: boolean;
};

function DropdownMenuItem({
  className = "",
  children,
  asChild,
  disabled = false,
  onClick,
  onKeyDown,
  ...props
}: DropdownMenuItemProps) {
  const { setOpen } = useDropdownMenu();
  const classes = `relative flex w-full cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium outline-none transition-colors hover:bg-slate-100 focus:bg-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
    disabled ? "pointer-events-none opacity-50" : ""
  } ${className}`;

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<MenuItemChildProps>;
    const childProps = child.props;

    return React.cloneElement(child, {
      ...childProps,
      role: "menuitem",
      tabIndex: childProps.tabIndex ?? -1,
      "aria-disabled": disabled || undefined,
      className: `${classes} ${childProps.className ?? ""}`,
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        childProps.onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      },
    });
  }

  const handleItemClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (!event.defaultPrevented) setOpen(false);
  };

  const handleItemKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <div
      {...props}
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      className={classes}
      onClick={handleItemClick}
      onKeyDown={handleItemKeyDown}
    >
      {children}
    </div>
  );
}

function DropdownMenuSeparator({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      className={`-mx-1.5 my-1.5 h-px bg-border ${className}`}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
};
