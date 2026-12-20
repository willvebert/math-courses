/**
 * Study Desk "Print" card. Students print practice sheets, guided notes, the course roadmap and FRQ booklets
 * (Form A, no rubric). Unit-check forms and every answer key or rubric are tutor/admin only: a printed Form A
 * would otherwise show a student the exact questions of their online check.
 */
import { useEffect, useState } from "preact/hooks";
import type { CourseModule, FRQPacket, Lesson } from "@vdm/contracts";
import { localDayKey } from "../../learn/progress.ts";
import { buildFormPacket, buildGuidedNotes, buildPracticeSheet, sheetSeed } from "../../print/packets.ts";
import { FormPacketView, FRQBookletView, GuidedNotesView, PracticeSheetView, WallRoadmapView } from "../../print/PrintSheets.tsx";
import { PrintPreview } from "../../print/PrintPreview.tsx";
import type { CourseData } from "../course-data.ts";

type Doc =
  | { kind: "practice"; unitId: string }
  | { kind: "notes"; unitId: string; lessons: Record<string, Lesson> }
  | { kind: "form"; assessmentId: string; form: string }
  | { kind: "frq"; packet: FRQPacket }
  | { kind: "roadmap" };

const STAFF_FORMS = ["A", "B", "C"];

export function PrintMenu(props: { module: CourseModule; data: CourseData; unitId: string; staff: boolean; now?: () => number }) {
  const { module, data, staff } = props;
  const config = module.config;
  const now = props.now ?? Date.now;
  const openUnits = config.units.filter((u) => data.access.some((a) => a.unitId === u.id && a.unlocked));
  const [unitId, setUnitId] = useState(openUnits.some((u) => u.id === props.unitId) ? props.unitId : (openUnits[0]?.id ?? config.units[0]!.id));
  const [form, setForm] = useState("A");
  const [withKey, setWithKey] = useState(false);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [frq, setFrq] = useState<FRQPacket[]>([]);

  useEffect(() => {
    let live = true;
    void module.frqPackets?.().then((list) => live && setFrq(list.filter((p) => staff || p.form === "A")));
    return () => {
      live = false;
    };
  }, [module, staff]);

  const unit = config.units.find((u) => u.id === unitId)!;
  const gate = config.assessments.find((a) => a.id === (unit.gateAssessmentId ?? unit.id));

  const openNotes = async () => setDoc({ kind: "notes", unitId, lessons: await module.lessons(unitId) });

  const render = (d: Doc) => {
    const t = now();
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
      case "roadmap":
        return <WallRoadmapView config={config} state={data.state} />;
    }
  };

  return (
    <div class="card stack-sm no-print print-menu" data-testid="print-menu">
      <div class="row-between">
        <strong>Print</strong>
        <label class="print-menu-unit">
          <span class="muted">Unit</span>
          <select value={unitId} onChange={(e) => setUnitId((e.currentTarget as HTMLSelectElement).value)} aria-label="Unit to print">
            {openUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div class="row-wrap">
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => setDoc({ kind: "practice", unitId })}>
          Practice Sheet
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => void openNotes()}>
          Guided Notes
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onClick={() => setDoc({ kind: "roadmap" })}>
          Course Roadmap
        </button>
        {frq.map((p) => (
          <button key={p.id} type="button" class="btn btn-secondary btn-sm" onClick={() => setDoc({ kind: "frq", packet: p })}>
            {p.title} (Form {p.form})
          </button>
        ))}
      </div>
      {staff ? (
        <div class="row-wrap" data-testid="print-staff">
          {gate ? (
            <>
              <select value={form} onChange={(e) => setForm((e.currentTarget as HTMLSelectElement).value)} aria-label="Form">
                {STAFF_FORMS.map((f) => (
                  <option key={f} value={f}>
                    Form {f}
                  </option>
                ))}
              </select>
              <button type="button" class="btn btn-secondary btn-sm" onClick={() => setDoc({ kind: "form", assessmentId: gate.id, form })}>
                {gate.title}
              </button>
            </>
          ) : null}
          <label class="checkbox-row">
            <input type="checkbox" checked={withKey} onChange={() => setWithKey(!withKey)} />
            <span>Include answer key / rubric</span>
          </label>
        </div>
      ) : null}
      {doc ? (
        <PrintPreview title="Print preview" onClose={() => setDoc(null)}>
          {render(doc)}
        </PrintPreview>
      ) : null}
    </div>
  );
}
