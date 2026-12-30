import { Composition } from "remotion";
import { getTemplate, templates } from "../lib/catalog";
import { sampleProject } from "../lib/project";
import { buildTimeline, FPS, HEIGHT, WIDTH } from "./engine/timeline";
import { Invitation, type InvitationProps } from "./Invitation";

export function RemotionRoot() {
  return <Composition id="Invitation" component={Invitation} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={900}
    defaultProps={{ project: sampleProject(templates[0].id) } as InvitationProps}
    calculateMetadata={({ props }) => ({ durationInFrames: buildTimeline(getTemplate(props.project.templateId) ?? templates[0], props.project).durationInFrames })} />;
}
