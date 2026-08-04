"use client";

import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

// Layout Architecture:
// ─────────────────────────────────────────────────────────────────────
// On lg+ (desktop): the outer wrapper is a flex row. AdminSidebar renders
// as a hidden-lg block (sticky flex child, w-64). Main column is flex-1 min-w-0.
//
// On <lg (mobile/tablet): the sidebar renders as an off-canvas AnimatePresence
// drawer fixed to the left, controlled by `sidebarOpen` state lifted here.
// The hamburger button in AdminHeader sets sidebarOpen=true.
// Clicking the backdrop or close button, or navigating, sets sidebarOpen=false.
//
// DO NOT add overflow-x-hidden to the outer wrapper:
//   - overflow:hidden on the flex row converts it into a scroll container
//   - This BREAKS sticky positioning on the sidebar child
//
// The correct containment strategy:
//   outer div  → no overflow constraint (min-w-0 on flex child handles it)
//   main col   → min-w-0 so it can shrink below content size
//   main elem  → overflow-y-auto for page scroll, NO overflow-x constraint
//   page root  → min-w-0 so it can shrink
//   table card → overflow-hidden (visual clip only, table scroll inside)
//   table wrap → overflow-x-auto (actual horizontal scroll container)
//   table      → min-w-[Xpx] (table itself can be wide, scrolls inside wrap)
// ─────────────────────────────────────────────────────────────────────

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    // Outer flex row. NO overflow-x constraint — min-w-0 on main column
    // is the correct containment mechanism.
    <div className="min-h-screen flex bg-dragon-bg-900 text-dragon-text">
      {/* Sidebar: sticky flex child on desktop, off-canvas drawer on mobile */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main column: flex-1 min-w-0 constrains it to remaining viewport width */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Header: rendered inside main column, inherits correct width automatically */}
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />

        {/* Page content area: scrolls vertically, does NOT clip horizontal */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-dragon-bg-900">
          {children}
        </main>
      </div>
    </div>
  );
}
