/**
 * Study Desk "Print" card. Students print practice sheets, guided notes, the course roadmap and FRQ booklets
 * (Form A, no rubric). Unit-check forms and every answer key or rubric are tutor/admin only: a printed Form A
 * would otherwise show a student the exact questions of their online check.
 */
import { Suspense, lazy } from "preact/compat";
import { useEffect, useState } from "preact/hooks";
import type { CourseModule, FRQPacket, WrittenExplanation } from "@vdm/contracts";
import type { CourseData } from "../course-data.ts";
import { tutorTests } from "../../exam/openings.ts";
import { useSessionUser } from "../services.tsx";
import { pickStudentVersion } from "../../learn/explanations.ts";

import type { PrintDoc as Doc } from "../../print/StudyPrintDoc.tsx";

/** The print views, packet builders and preview shell load only when a document is opened. */
const StudyPrintDoc = lazy(() => import("../../print/StudyPrintDoc.tsx").then((m) => ({ default: m.StudyPrintDoc })));

const STAFF_FORMS = ["A", "B", "C"];
/** Paper midterms and finals have their own versions, so none matches the one a student takes online. */
const PAPER_FORMS = ["Paper A", "Paper B", "Paper C"];

export function PrintMenu(props: { module: CourseModule; data: CourseData; unitId: string; staff: boolean; now?: () => number }) {
  const { module, data, staff } = props;
  const user = useSessionUser();
  const config = module.config;
  const now = props.now ?? Date.now;
  const openUnits = config.units.filter((u) => data.access.some((a) => a.unitId === u.id && a.unlocked));
  const [unitId, setUnitId] = useState(openUnits.some((u) => u.id === props.unitId) ? props.unitId : (openUnits[0]?.id ?? config.units[0]!.id));
  const [form, setForm] = useState("A");
  const staffTests = staff ? tutorTests(config) : [];
  const [paper, setPaper] = useState(PAPER_FORMS[0]!);
  const [withKey, setWithKey] = useState(false);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [frq, setFrq] = useState<FRQPacket[]>([]);
  const [explanation, setExplanation] = useState<WrittenExplanation | null>(null);
  const [explVersionId, setExplVersionId] = useState("");

  useEffect(() => {
    let live = true;
    void module.frqPackets?.().then((list) => live && setFrq(list.filter((p) => staff || p.form === "A")));
    return () => {
      live = false;
    };
  }, [module, staff]);

  useEffect(() => {
    let live = true;
    setExplanation(null);
    if (!module.writtenExplanations) return;
    void module
      .writtenExplanations(unitId)
      .then((list) => {
        if (!live) return;
        const first = list[0] ?? null;
        setExplanation(first);
        if (first) setExplVersionId(first.versions[0]?.id ?? "");
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [module, unitId]);

  const unit = config.units.find((u) => u.id === unitId)!;
  const gate = config.assessments.find((a) => a.id === (unit.gateAssessmentId ?? unit.id));

  const openNotes = async () => setDoc({ kind: "notes", unitId, lessons: await module.lessons(unitId) });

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
        {explanation && !staff ? (
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            data-testid="print-explain-btn"
            onClick={() => {
              const saved = data.boot.writtenExplanations.find((x) => x.unitId === unitId);
              const v = pickStudentVersion(explanation, user?.id ?? "anon", saved?.versionId);
              setDoc({ kind: "explanation", unitId, family: explanation, version: v });
            }}
          >
            Explain it
          </button>
        ) : null}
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
          {explanation ? (
            <>
              <select value={explVersionId} onChange={(e) => setExplVersionId((e.currentTarget as HTMLSelectElement).value)} aria-label="Explain it version">
                {explanation.versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    Version {v.id}
                    {v.audience === "tutor" ? " (Tutor Live)" : ""}
                  </option>
                ))}
              </select>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-testid="print-explain-btn"
                onClick={() => {
                  const v = explanation.versions.find((x) => x.id === explVersionId) ?? explanation.versions[0]!;
                  setDoc({ kind: "explanation", unitId, family: explanation, version: v });
                }}
              >
                Explain it
              </button>
            </>
          ) : null}
          {staffTests.length > 0 ? (
            <>
              <select value={paper} onChange={(e) => setPaper((e.currentTarget as HTMLSelectElement).value)} aria-label="Paper version">
                {PAPER_FORMS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              {staffTests.map((a) => (
                <button key={a.id} type="button" class="btn btn-secondary btn-sm" data-paper-test={a.id} onClick={() => setDoc({ kind: "form", assessmentId: a.id, form: paper })}>
                  {a.title}
                </button>
              ))}
            </>
          ) : null}
          <label class="checkbox-row">
            <input type="checkbox" checked={withKey} onChange={() => setWithKey(!withKey)} />
            <span>Include answer key / rubric</span>
          </label>
          <span class="muted">Printed times are standard. For a student with extra time, write the longer time on the paper.</span>
        </div>
      ) : null}
      {doc ? (
        <Suspense fallback={null}>
          <StudyPrintDoc doc={doc} module={module} data={data} staff={staff} withKey={withKey} now={now} onClose={() => setDoc(null)} />
        </Suspense>
      ) : null}
    </div>
  );
}
