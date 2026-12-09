"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "admin-sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 220;
const MAX_WIDTH = 440;

interface ResizableSidebarProps {
  title: string;
  children: React.ReactNode;
}

export default function ResizableSidebar({ title, children }: ResizableSidebarProps) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isDragging, setIsDragging] = useState(false);
  const widthRef = useRef(DEFAULT_WIDTH);

  useEffect(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (saved >= MIN_WIDTH && saved <= MAX_WIDTH) {
      widthRef.current = saved;
      const frame = requestAnimationFrame(() => setWidth(saved));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const startX = e.clientX;
    const startWidth = widthRef.current;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const nextWidth = Math.min(
        MAX_WIDTH,
        Math.max(MIN_WIDTH, startWidth + (moveEvent.clientX - startX))
      );
      widthRef.current = nextWidth;
      setWidth(nextWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      localStorage.setItem(STORAGE_KEY, String(widthRef.current));
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <aside
      style={{ width }}
      className="relative flex min-h-screen shrink-0 flex-col border-r border-gray-200 bg-white select-none"
    >
      <div className="border-b border-gray-200 px-6 py-5">
        <h2 className="truncate text-lg font-semibold text-gray-900">{title}</h2>
      </div>

      <nav className="flex-1 space-y-1 overflow-x-hidden px-3 py-4">{children}</nav>

      {/* Drag handle on right edge */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        onMouseDown={handleMouseDown}
        onDoubleClick={() => {
          widthRef.current = DEFAULT_WIDTH;
          setWidth(DEFAULT_WIDTH);
          localStorage.setItem(STORAGE_KEY, String(DEFAULT_WIDTH));
        }}
        title="Drag to resize sidebar (double-click to reset)"
        className={`absolute right-0 top-0 h-full w-1.5 cursor-col-resize transition ${
          isDragging ? "bg-black/30" : "hover:bg-black/15"
        }`}
      />
    </aside>
  );
}
