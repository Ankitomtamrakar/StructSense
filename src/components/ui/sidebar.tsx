"use client";
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Wind } from "lucide-react";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type Module = 'Slab' | 'Staircase' | 'Beam' | 'Column' | 'Foundation' | 'Wind';

const modules = [
  { 
    id: 'Slab' as Module, 
    name: 'Slab Design', 
    color: 'text-emerald-500',
    activeBg: 'bg-emerald-500/10',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M2 12l10-5 10 5-10 5-10-5z" />
        <path d="M2 16l10 5 10-5" />
        <path d="M6 10l6 3 6-3" />
      </svg>
    ), 
  },
  { 
    id: 'Staircase' as Module, 
    name: 'Staircase Design', 
    color: 'text-amber-500',
    activeBg: 'bg-amber-500/10',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M3 21h18" />
        <path d="M3 21v-4h4v-4h4v-4h4v-4h4" />
      </svg>
    ), 
  },
  { 
    id: 'Beam' as Module, 
    name: 'Beam Design', 
    color: 'text-blue-500',
    activeBg: 'bg-blue-500/10',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <rect x="3" y="8" width="18" height="8" rx="1" />
        <path d="M3 6v12" />
        <path d="M21 6v12" />
        <path d="M8 8v8" />
        <path d="M16 8v8" />
      </svg>
    ),
  },
  { 
    id: 'Column' as Module, 
    name: 'Column Design', 
    color: 'text-indigo-500',
    activeBg: 'bg-indigo-500/10',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <rect x="8" y="3" width="8" height="18" rx="1" />
        <path d="M6 3h12" />
        <path d="M6 21h12" />
        <path d="M12 3v18" />
      </svg>
    ),
  },
  { 
    id: 'Foundation' as Module, 
    name: 'Foundation Design', 
    color: 'text-rose-500',
    activeBg: 'bg-rose-500/10',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M10 3h4v8h-4z" />
        <rect x="4" y="11" width="16" height="6" rx="1" />
        <path d="M2 17h20" />
        <path d="M6 14h12" />
      </svg>
    ),
  },
  { 
    id: 'Wind' as Module, 
    name: 'Wind Calc', 
    color: 'text-sky-500',
    activeBg: 'bg-sky-500/10',
    icon: <Wind className="h-6 w-6" />, 
  },
];

interface SidebarProps {
  activeModule: Module;
  setActiveModule: (module: Module) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeModule, setActiveModule }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <aside 
      className="fixed top-24 left-4 z-50 transition-all duration-300 ease-in-out no-print"
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className={cn(
        "bg-white/40 backdrop-blur-xl border border-white/40 shadow-2xl overflow-hidden transition-all duration-300 ease-in-out",
        "rounded-[24px]", // Maintain consistent corner radius
        isExpanded ? 'w-64 p-4' : 'w-16 p-2'
      )}>
        <nav>
          <ul className="space-y-2">
            {modules.map((mod) => {
              const isActive = activeModule === mod.id;
              return (
                <li key={mod.id}>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost"
                          className={cn(
                            "w-full flex items-center justify-start rounded-full transition-all duration-200",
                            isExpanded ? 'px-4 h-12' : 'h-12 w-12 p-0 justify-center',
                            isActive ? mod.activeBg : "hover:bg-white/20"
                          )}
                          onClick={() => {
                            setActiveModule(mod.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <div className={cn(
                            "transition-all duration-300",
                            isActive ? mod.color : "text-slate-600/70"
                          )}>
                            {mod.icon}
                          </div>
                          {isExpanded && (
                            <span className={cn(
                              "ml-4 text-sm font-bold transition-all duration-200",
                              isActive ? "text-slate-900" : "text-slate-600"
                            )}>
                              {mod.name}
                            </span>
                          )}
                        </Button>
                      </TooltipTrigger>
                      {!isExpanded && (
                        <TooltipContent side="right" className="bg-white/90 backdrop-blur-md border-slate-200 text-slate-900 font-bold">
                          <p>{mod.name}</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </TooltipProvider>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
};
