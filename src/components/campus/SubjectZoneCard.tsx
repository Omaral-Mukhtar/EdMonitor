"use client";

import { Video, VolumeX } from "lucide-react";
import { TopicRoomCard } from "@/components/campus/TopicRoomCard";
import { Badge } from "@/components/ui/badge";
import type { CampusRoomConfig, CampusZoneConfig } from "@/lib/campus-rooms";
import { cn } from "cn";

interface SubjectZoneCardProps {
  zone: CampusZoneConfig;
  rooms: CampusRoomConfig[];
  roomCounts: Record<string, number>;
  zoneActiveCount: number;
  peerTablesAllowed?: boolean;
}

export function SubjectZoneCard({
  zone,
  rooms,
  roomCounts,
  zoneActiveCount,
  peerTablesAllowed = true,
}: SubjectZoneCardProps) {
  return (
    <section
      data-testid={`zone-card-${zone.id}`}
      className="studio-card relative flex flex-col overflow-hidden rounded-2xl"
    >
      <div className={cn("h-1.5 w-full", zone.barClass)} aria-hidden="true" />

      <div className="flex flex-col gap-5 p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span
                className={cn("h-5 w-1 shrink-0 rounded-full", zone.barClass)}
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold tracking-tight text-slate-900">
                {zone.title}
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {zone.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-row items-center justify-between gap-2 sm:flex-col sm:items-end sm:gap-1.5">
            <Badge
              variant="outline"
              className={cn(
                "gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                zone.badgeClass
              )}
            >
              {zone.allowAudioVideo ? (
                <Video className="size-3" />
              ) : (
                <VolumeX className="size-3" />
              )}
              <span>{zone.subtitle}</span>
            </Badge>
            <span className="tabular-mono inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span
                className={cn("size-1.5 rounded-full", zone.dotActiveClass)}
                aria-hidden="true"
              />
              <span>{zoneActiveCount} in rooms</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3.5">
          {rooms.map((room) => (
            <TopicRoomCard
              key={room.slug}
              room={room}
              zone={zone}
              activeCount={roomCounts[room.slug] ?? 0}
              peerTablesAllowed={peerTablesAllowed}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
