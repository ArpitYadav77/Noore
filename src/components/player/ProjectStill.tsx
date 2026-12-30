"use client";
import { Thumbnail } from "@remotion/player";
import { useMemo } from "react";
import { getTemplate } from "@/lib/catalog";
import type { WeddingProject } from "@/lib/types";
import { buildTimeline, FPS, HEIGHT, WIDTH } from "@/video/engine/timeline";
import { Invitation } from "@/video/Invitation";

/** A still of the customer's own invitation, drawn by the same code as the video. */
export default function ProjectStill({ project }: { project: WeddingProject }) {
  const timeline = useMemo(() => buildTimeline(getTemplate(project.templateId)!, project), [project]); const inputProps = useMemo(() => ({ project, silent: true }), [project]);
  return <Thumbnail component={Invitation} inputProps={inputProps} compositionWidth={WIDTH} compositionHeight={HEIGHT} fps={FPS} durationInFrames={timeline.durationInFrames} frameToDisplay={timeline.scenes.find((s) => s.kind === "couple")?.hold ?? 0} style={{ width: "100%", height: "100%" }} />;
}
