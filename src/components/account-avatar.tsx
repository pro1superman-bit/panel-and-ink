"use client";

import React from "react";

const AVATAR_PALETTE = [
  { bg: "#E11D48", ink: "#FFFFFF", ring: "#FDA4AF" }, // Vermilion
  { bg: "#1D4ED8", ink: "#FFFFFF", ring: "#93C5FD" }, // Cobalt
  { bg: "#047857", ink: "#FFFFFF", ring: "#6EE7B7" }, // Forest
  { bg: "#B45309", ink: "#FFFFFF", ring: "#FCD34D" }, // Ochre
  { bg: "#6D28D9", ink: "#FFFFFF", ring: "#C4B5FD" }, // Ink Violet
  { bg: "#0F766E", ink: "#FFFFFF", ring: "#5EEAD4" }, // Teal
];

export function getAccountInitial(email: string): string {
  const trimmed = (email || "").trim();
  const match = trimmed.match(/[A-Za-z0-9]/);
  return match ? match[0].toUpperCase() : "P";
}

export function getAccountHandle(email: string): string {
  const local = (email || "").split("@")[0] || "creator";
  return local.length > 14 ? `${local.slice(0, 12)}…` : local;
}

export function getAvatarPalette(email: string) {
  let hash = 0;
  const s = (email || "creator").toLowerCase();
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

interface AccountAvatarProps {
  email: string;
  size?: "sm" | "md" | "lg";
  online?: boolean;
  celebrate?: boolean;
}

export function AccountAvatar({
  email,
  size = "sm",
  online = true,
  celebrate = false,
}: AccountAvatarProps) {
  const initial = getAccountInitial(email);
  const palette = getAvatarPalette(email);

  return (
    <span
      className={`pi-avatar pi-avatar-${size} ${celebrate ? "is-celebrating" : ""}`}
      style={
        {
          "--avatar-bg": palette.bg,
          "--avatar-ink": palette.ink,
          "--avatar-ring": palette.ring,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      {celebrate && (
        <svg className="pi-avatar-burst" viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <circle cx="60" cy="60" r="46" stroke="var(--avatar-bg)" strokeWidth="2.5" strokeDasharray="8 6" />
          <line x1="60" y1="4" x2="60" y2="18" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="60" y1="102" x2="60" y2="116" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="4" y1="60" x2="18" y2="60" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="102" y1="60" x2="116" y2="60" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="19" y1="19" x2="29" y2="29" stroke="var(--avatar-bg)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="91" y1="91" x2="101" y2="101" stroke="var(--avatar-bg)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="101" y1="19" x2="91" y2="29" stroke="var(--avatar-bg)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="29" y1="91" x2="19" y2="101" stroke="var(--avatar-bg)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      <span className="pi-avatar-disc">{initial}</span>
      {online && <span className="pi-avatar-dot" />}
    </span>
  );
}
