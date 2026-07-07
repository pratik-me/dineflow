"use client";

import { Theme as ThemeType, useTheme } from "@/providers/theme-provider";
import { Sun, Moon, Monitor, LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Theme = () => {
  const { setTheme, theme } = useTheme();

  const options: { value: ThemeType; icon: LucideIcon; label: string }[] = [
    { value: "light", icon: Sun, label: "Light" },
    { value: "dark", icon: Moon, label: "Dark" },
    { value: "system", icon: Monitor, label: "System" },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <div className="inline-flex items-center p-1 bg-secondary/50 border border-border/50 rounded-full backdrop-blur-sm">
        {options.map(({ value, icon: Icon, label }) => {
          const isActive = theme === value;

          return (
            <Tooltip key={value}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setTheme(value)}
                  aria-label={`${label} Theme`}
                  className={`
                    relative flex items-center justify-center p-2.5 rounded-full transition-all duration-300 ease-in-out
                    ${
                      isActive
                        ? "bg-background text-foreground shadow-[0_0_14px_rgba(0,0,0,0.1)] dark:shadow-[0_0_14px_rgba(255,255,255,0.15)] ring-1 ring-border/50 scale-100"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/80 scale-95"
                    }
                  `}
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={`transition-all duration-300 ${
                      isActive ? "opacity-100" : "opacity-70"
                    }`}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                sideOffset={12}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${theme === "light" ? "text-black bg-white" : "text-white bg-black"}`}
              >
                <p>{label}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
};

export default Theme;
