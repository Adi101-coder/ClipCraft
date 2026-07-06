import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, FolderOpen, Upload, Layout, Settings, CreditCard,
  Scissors, ChevronLeft, LogOut, Bell
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: FolderOpen, label: 'Projects', path: '/dashboard/projects' },
  { icon: Upload, label: 'Uploads', path: '/dashboard/uploads' },
  { icon: Layout, label: 'Templates', path: '/dashboard/templates' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
  { icon: CreditCard, label: 'Billing', path: '/dashboard/billing' },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex-shrink-0 h-screen flex flex-col border-r border-white/[0.06] bg-[#0a0a16] overflow-hidden z-20"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-glow-purple">
          <Scissors className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-base whitespace-nowrap overflow-hidden"
          >
            Clip<span className="gradient-text">Craft</span>
            <span className="text-purple-400 ml-1 text-xs font-semibold">AI</span>
          </motion.span>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                isActive
                  ? 'bg-purple-500/15 text-purple-300'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-xl bg-purple-500/15"
                  transition={{ duration: 0.2 }}
                />
              )}
              <item.icon className={cn('w-4 h-4 flex-shrink-0 relative z-10', isActive ? 'text-purple-400' : '')} />
              {!collapsed && (
                <span className="relative z-10 whitespace-nowrap">{item.label}</span>
              )}
              {isActive && !collapsed && (
                <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-purple-400 z-10" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom: user + logout */}
      <div className="border-t border-white/[0.06] p-3 space-y-1">
        <button
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
          title={collapsed ? 'Notifications' : undefined}
        >
          <Bell className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Notifications</span>}
        </button>

        {/* User */}
        <div className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] cursor-pointer transition-all', collapsed && 'justify-center')}>
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            JD
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white/80 truncate">John Doe</p>
              <p className="text-[10px] text-white/30 truncate">Pro Plan</p>
            </div>
          )}
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/30 hover:text-white/60 hover:bg-white/[0.04] transition-all"
          title={collapsed ? 'Back to site' : undefined}
        >
          <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
          {!collapsed && <span>Back to Site</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 rounded-full bg-[#161630] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white hover:border-white/[0.2] transition-all z-30"
      >
        <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronLeft className="w-3 h-3" />
        </motion.div>
      </button>
    </motion.aside>
  )
}
