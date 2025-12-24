//src\components\ui\date-range-picker.tsx
import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { addDays, format } from "date-fns"
import { DateRange as ReactDayPickerDateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { DateRange, DateRange as LocalDateRange } from "@/types/index"

// Helper function to convert between types
const convertToLocalDateRange = (range: ReactDayPickerDateRange | undefined): LocalDateRange | undefined => {
  if (!range?.from || !range?.to) return undefined;
  return {
    from: range.from,
    to: range.to
  };
};

const convertToReactDayPickerDateRange = (range: LocalDateRange | undefined): ReactDayPickerDateRange | undefined => {
  if (!range?.from || !range?.to) return undefined;
  return {
    from: range.from,
    to: range.to
  };
};

interface DateRangePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: DateRange;
  onValueChange?: (date: DateRange | undefined) => void;
  className?: string;
}

export function DateRangePicker({
  className,
  value,
  onValueChange,
  ...props
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  const handleSelect = (range: ReactDayPickerDateRange | undefined) => {
    const convertedRange = convertToLocalDateRange(range);
    onValueChange?.(convertedRange);
    if (range?.from && range?.to) {
      setIsOpen(false)
    }
  }

  const selectedRange = convertToReactDayPickerDateRange(value);

  return (
    <div className={cn("grid gap-2", className)} {...props}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal",
              !value?.from && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, "LLL dd, y")} -{" "}
                  {format(value.to, "LLL dd, y")}
                </>
              ) : (
                format(value.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 border-b">
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const today = new Date()
                  const range = {
                    from: addDays(today, -7),
                    to: today,
                  };
                  handleSelect(range);
                }}
              >
                Last 7 days
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const today = new Date()
                  const range = {
                    from: addDays(today, -30),
                    to: today,
                  };
                  handleSelect(range);
                }}
              >
                Last 30 days
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const today = new Date()
                  const range = {
                    from: addDays(today, -90),
                    to: today,
                  };
                  handleSelect(range);
                }}
              >
                Last 90 days
              </Button>
            </div>
          </div>
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={value?.from}
            selected={selectedRange}
            onSelect={handleSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}