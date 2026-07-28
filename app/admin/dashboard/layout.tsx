import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

// Layout Architecture:
// ─────────────────────────────────────────────────────────────────────
// The outer wrapper is a flex row. AdminSidebar is a FLEX CHILD with:
//   - w-64 shrink-0 sticky top-0 h-screen
// This means the sidebar participates in normal document flow and sticks
// vertically as main content scrolls.
//
// The main column is flex-1 min-w-0:
//   - flex-1 allows it to fill remaining space
//   - min-w-0 is CRITICAL: without it, a flex child's min-width defaults
//     to "auto" which means it will expand to fit its content, causing
//     the entire row to exceed viewport width.
//
// DO NOT add overflow-x-hidden to the outer wrapper:
//   - overflow:hidden on the flex row converts it into a scroll container
//   - This BREAKS sticky positioning on the sidebar child
//   - It hides content rather than preventing overflow
//
// DO NOT add overflow-x-hidden to <main>:
//   - Tables use overflow-x-auto on their own scroll wrappers
//   - Adding overflow-x-hidden on main would clip those scrollable regions
//   - Tables become inaccessible (right columns cut off, no scroll bar)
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
  return (
    // Outer flex row. NO overflow-x constraint — min-w-0 on main column
    // is the correct containment mechanism.
    <div className="min-h-screen flex bg-dragon-bg-900 text-dragon-text">
      {/* Sidebar: sticky flex child, w-64 = 256px */}
      <AdminSidebar />

      {/* Main column: flex-1 min-w-0 constrains it to remaining viewport width */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Header: rendered inside main column, inherits correct width automatically */}
        <AdminHeader />

        {/* Page content area: scrolls vertically, does NOT clip horizontal */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-dragon-bg-900">
          {children}
        </main>
      </div>
    </div>
  );
}
