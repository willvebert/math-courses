/** Lazy-loaded body of the Study Desk Print card: packet builders, print views and the preview shell. */
import type { CourseModule, ExplanationVersion, FRQPacket, Lesson, WrittenExplanation } from "@vdm/contracts";
import { localDayKey } from "../learn/progress.ts";
import type { CourseData } from "../app/course-data.ts";
import { buildFormPacket, buildGuidedNotes, buildPracticeSheet, sheetSeed } from "./packets.ts";
import { FormPacketView, FRQBookletView, GuidedNotesView, PracticeSheetView, WallRoadmapView, WrittenExplanationPrintView } from "./PrintSheets.tsx";
import { PrintPreview } from "./PrintPreview.tsx";

export type PrintDoc =
  | { kind: "practice"; unitId: string }
  | { kind: "notes"; unitId: string; lessons: Record<string, Lesson> }
  | { kind: "form"; assessmentId: string; form: string }
  | { kind: "frq"; packet: FRQPacket }
  | { kind: "explanation"; unitId: string; family: WrittenExplanation; version: ExplanationVersion }
  | { kind: "roadmap" };

export function StudyPrintDoc(props: { doc: PrintDoc; module: CourseModule; data: CourseData; staff: boolean; withKey: boolean; now: () => number; onClose: () => void }) {
  const { module, data, staff, withKey } = props;
  const config = module.config;
  const d = props.doc;
  const render = () => {
    const t = props.now();
    switch (d.kind) {
      case "practice":
        return (
          <PracticeSheetView
            sheet={buildPracticeSheet({ module, unitId: d.unitId, state: data.state, access: data.access, seed: sheetSeed(config.id, d.unitId, localDayKey(t)), now: t })}
            staff={staff}
            showKey={withKey}
          />
        );
      case "notes":
        return <GuidedNotesView notes={buildGuidedNotes({ module, unitId: d.unitId, lessons: d.lessons, state: data.state, access: data.access, now: t })} />;
      case "form": {
        const a = config.assessments.find((x) => x.id === d.assessmentId)!;
        return <FormPacketView packet={buildFormPacket({ module, assessment: a, form: d.form, state: data.state, access: data.access, now: t })} staff={staff} showKey={withKey} />;
      }
      case "frq":
        return <FRQBookletView packet={d.packet} staff={staff} showRubric={withKey} />;
      case "explanation": {
        const unitTitle = config.units.find((u) => u.id === d.unitId)?.title ?? d.unitId;
        return (
          <WrittenExplanationPrintView
            courseTitle={config.title}
            unitTitle={unitTitle}
            family={d.family}
            version={d.version}
            staff={staff}
            showRubric={withKey}
          />
        );
      }
      case "roadmap":
        return <WallRoadmapView config={config} state={data.state} />;
    }
  };
  return (
    <PrintPreview title="Print preview" onClose={props.onClose}>
      {render()}
    </PrintPreview>
  );
}
