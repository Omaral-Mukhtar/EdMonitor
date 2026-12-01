"use client";

import Link from "next/link";
import { ArrowRight, Lock, Sparkles, Video, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CampusRoomConfig, CampusZoneConfig } from "@/lib/campus-rooms";
import { cn } from "cn";

interface TopicRoomCardProps {
  room: CampusRoomConfig;
  zone: CampusZoneConfig;
  activeCount: number;
  peerTablesAllowed?: boolean;
}

export function TopicRoomCard({
  room,
  zone,
  activeCount,
  peerTablesAllowed = true,
}: TopicRoomCardProps) {
  const filledSeats = Math.min(room.capacity, Math.max(0, activeCount));
  const isParentSoloRestricted = room.allowAudioVideo && !peerTablesAllowed;

  return (
    <article
      data-testid={`room-card-${room.slug}`}
      className={cn(
        "group flex flex-col gap-3.5 rounded-xl border border-slate-200/85 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:shadow-md",
        room.allowAudioVideo
          ? "hover:border-indigo-200"
          : "hover:border-teal-200"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "tabular-mono inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-semibold",
                zone.badgeClass
              )}
            >
              {room.code}
            </span>
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {room.name}
            </h3>
          </div>
          <p className="mt-1.5 line-clamp-1 text-xs text-slate-500">
            {room.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className={cn(
              "gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              zone.badgeClass
            )}
          >
            {room.allowAudioVideo ? (
              <Video className="size-3" />
            ) : (
              <VolumeX className="size-3" />
            )}
            <span>{room.modeBadge}</span>
          </Badge>
          {isParentSoloRestricted ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
            >
              <Lock className="size-3" />
              <span>Solo Focus</span>
            </Badge>
          ) : room.allowAudioVideo ? (
            <Badge
              variant="outline"
              className="hidden gap-1 rounded-full border-blue-200/80 bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-700 sm:inline-flex"
            >
              <Sparkles className="size-3" />
              <span>Math AI</span>
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-1.5"
            aria-label={`${filledSeats} of ${room.capacity} seats occupied`}
          >
            {Array.from({ length: room.tableCount }, (_, tableIdx) => (
              <div
                key={tableIdx}
                className="flex items-center gap-0.5 rounded-md bg-slate-50 px-1.5 py-1 ring-1 ring-slate-200/70"
              >
                {Array.from({ length: room.seatsPerTable }, (_, seatIdx) => {
                  const flatIndex = tableIdx * room.seatsPerTable + seatIdx;
                  const isOccupied = flatIndex < filledSeats;
                  return (
                    <span
                      key={seatIdx}
                      className={cn(
                        "size-1.5 rounded-full transition-colors",
                        isOccupied ? zone.dotActiveClass : "bg-slate-200"
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <span className="tabular-mono rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200/70">
            {room.tableCount} tables · {activeCount}/{room.capacity} active
          </span>
        </div>

        <Button
          size="sm"
          variant={room.allowAudioVideo ? "default" : "outline"}
          nativeButton={false}
          render={<Link href={`/campus/${room.slug}`} />}
          className={cn(
            "h-8 gap-1 rounded-xl px-3 text-xs font-medium transition-colors",
            room.allowAudioVideo
              ? "bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700"
              : "border-teal-200 bg-teal-50/60 text-teal-900 hover:border-teal-300 hover:bg-teal-100/70"
          )}
        >
          <span>Enter Room</span>
          <ArrowRight data-icon="inline-end" className="size-3" />
        </Button>
      </div>
    </article>
  );
}
