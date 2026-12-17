import { Outlet } from "react-router"

import { Sidebar } from "./Sidebar"
import { TopBar } from "./TopBar"

export function AppShell() {
  return (
    <div className="grid min-h-screen grid-cols-[216px_minmax(0,1fr)] gap-4 p-4">
      <Sidebar />
      <main className="min-w-0">
        <TopBar />
        <Outlet />
      </main>
    </div>
  )
}
