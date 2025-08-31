"use client"
import Image from "next/image"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Users, Smartphone, UserCheck, Wrench, BarChart3, Menu, X } from "lucide-react"

const navigation = [
  { name: "Tableau de Bord", href: "/", icon: BarChart3 },
  { name: "Gestion Employés", href: "/employees", icon: Users },
  { name: "Inventaire Téléphones", href: "/phones", icon: Smartphone },
  { name: "Affectations", href: "/assignments", icon: UserCheck },
  { name: "Dépannages", href: "/repairs", icon: Wrench },
]

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="bg-white border-gray-200 shadow-sm"
        >
          {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 sidebar-gradient border-r border-gray-200 shadow-lg transform transition-transform duration-200 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
  <div className="h-8 w-8 orange-gradient rounded-lg flex items-center justify-center">
    <Smartphone className="h-5 w-5 text-white" />
  </div>
  <div className="h-8 w-auto mt-4">
    <Image src="/lumierelogo.jpeg" alt="PhoneManager Logo" width={100} height={32} />
  </div>
</div>

          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              const IconComponent = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-primary text-white shadow-md"
                      : "text-gray-600 hover:text-gray-900 hover:bg-orange-50",
                  )}
                >
                  <IconComponent className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">© 2024 PhoneManager</p>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-30 bg-black bg-opacity-25 lg:hidden" onClick={() => setIsOpen(false)} />
      )}
    </>
  )
}
