import * as React from "react"

import { cn } from "@/lib/utils"

interface SelectProps {
  children: React.ReactNode;
  value: string;
  onValueChange: (value: string) => void;
}

const Select = ({ children, value, onValueChange }: SelectProps) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSelect = (newValue: string) => {
    onValueChange(newValue);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.select-dropdown')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  let triggerElement: React.ReactElement | null = null;
  let contentElement: React.ReactElement | null = null;

  React.Children.forEach(children, (child) => {
    if (React.isValidElement(child)) {
      if (child.type === SelectTrigger) {
        triggerElement = React.cloneElement(child, {
          value,
          onValueChange,
          isOpen,
          setIsOpen,
          onSelect: handleSelect
        } as any);
      } else if (child.type === SelectContent) {
        contentElement = React.cloneElement(child, {
          onSelect: handleSelect
        } as any);
      }
    }
  });

  return (
    <div className="relative inline-block w-full select-dropdown">
      {triggerElement}
      {isOpen && contentElement && (
        <div className="absolute z-50 mt-1 max-h-96 w-max min-w-full overflow-auto rounded-md border bg-popover py-1 shadow-md">
          {contentElement}
        </div>
      )}
    </div>
  );
};

interface SelectTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> {
  value?: string;
  children?: React.ReactNode;
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, children, value, isOpen, setIsOpen, ...props }, ref) => {
    return (
      <button
        type="button"
        className={cn(
          "flex h-10 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
          className
        )}
        onClick={() => setIsOpen?.(!isOpen)}
        ref={ref}
        {...props}
      >
        <span>{children || value || 'Select...'}</span>
        <svg className="h-4 w-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isOpen ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
        </svg>
      </button>
    );
  }
);

SelectTrigger.displayName = "SelectTrigger";

interface SelectContentProps {
  children: React.ReactNode;
  onSelect?: (value: string) => void;
}

const SelectContent = ({ children, onSelect }: SelectContentProps) => {
  return (
    <>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === SelectItem) {
          return React.cloneElement(child, { onSelect } as any);
        }
        return child;
      })}
    </>
  );
};

interface SelectItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  value: string;
  onSelect?: (value: string) => void;
  children: React.ReactNode;
}

const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ className, children, value, onSelect, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground whitespace-nowrap",
        className
      )}
      onClick={() => onSelect?.(value)}
      {...props}
    >
      {children}
    </div>
  )
);
SelectItem.displayName = "SelectItem";

interface SelectValueProps {
  placeholder?: string;
}

const SelectValue = ({ placeholder }: SelectValueProps) => (
  <span className="text-muted-foreground">{placeholder}</span>
);

interface CategoryDropdownProps {
  categories: string[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

const CategoryDropdown = ({ categories, value, onValueChange, className }: CategoryDropdownProps) => {
  const getDisplayValue = () => {
    if (value === 'all') return 'All Categories';
    return value;
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className || "md:w-1/4"}>
        {getDisplayValue()}
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Categories</SelectItem>
        {categories.map(category => (
          <SelectItem key={category} value={category}>{category}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { Select, SelectTrigger, SelectContent, SelectItem, SelectValue, CategoryDropdown };
