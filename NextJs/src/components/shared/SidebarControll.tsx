"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useSidebar } from "../ui/sidebar";

export function SidebarController() {
  const pathname = usePathname();
  const { setOpen } = useSidebar();
  const lastHandledPath = useRef<string | null>(null);

  useEffect(() => {
    if (lastHandledPath.current === pathname) return;
    lastHandledPath.current = pathname;

    const isTaskPage = /^\/projects\/[^/]+\/[^/]+\/task\/[^/]+\/?$/.test(
      pathname,
    );
    if (isTaskPage) setOpen(false);
  }, [pathname, setOpen]);

  return null;
}
