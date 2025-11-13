"use client";

import React from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Este layout ahora NO tiene Navbar
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="px-4 py-6">{children}</main>
    </div>
  );
}
