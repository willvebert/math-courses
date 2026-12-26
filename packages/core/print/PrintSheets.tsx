/**
 * Print views: neutral #000 on #fff sheets (see print.css). Every problem goes through its item type's
 * `renderPrint`, so print never falls behind the interactive renderers. Answer keys and rubrics render only
 * when the caller passes `staff` (tutor/admin) as well as asking for them.
 */
import { Fragment, type ComponentChildren } from "preact";
import type { CourseConfig, ExplanationVersion, FRQPacket, SyncStateV2, WrittenExplanation } from "@vdm/contracts";
import { ItemPrint } from "../items/renderers.tsx";
import { AnswerKey } from "../items/parts.tsx";
import { RichText, TeX } from "../render/RichMath.tsx";
import { Visual } from "../visuals/Visual.tsx";
import type { CalculatorUse } from "../exam/build.ts";
import type { FormPacket, GuidedNotes, PacketItem, PacketSection, PracticeSheet } from "./packets.ts";

export function PrintHeader(props: { title: string; subtitle?: string; nameLine?: boolean }) {
  return (
    <header class="print-header-grid">
      <div>
        <strong>{props.title}</strong>
        {props.subtitle ? <div>{props.subtitle}</div> : null}
      </div>
      <div>{props.nameLine === false ? "" : "Name: ____________"}</div>
      <div>{props.nameLine === false ? "" : "Date: ____________"}</div>
    </header>
  );
}

export function PrintSheet(props: { children: ComponentChildren; testid?: string }) {
  return (
    <div class="print-sheet" data-testid={props.testid ?? "print-sheet"}>
      {props.children}
    </div>
  );
}

const CALCULATOR_LABEL: Record<CalculatorUse, string> = {
  all: "Calculator allowed",
  some: "Calculator only on questions marked “Calculator allowed”",
  none: "No calculator"
};

function ItemsList(props: { items: readonly PacketItem[]; showAnswer?: boolean }) {
  return (
    <>
      {props.items.map((it) => (
        <div key={it.number} class="print-item" data-skill={it.problem.skillId}>
          {it.calculator ? <div class="print-calculator-note">Calculator allowed</div> : null}
          <ItemPrint problem={it.problem} number={it.number} showAnswer={!!props.showAnswer} workSpace />
        </div>
      ))}
    </>
  );
}

/** Separate answer-key page (tutor/admin only). */
export function AnswerKeyPage(props: { title: string; items: readonly PacketItem[]; sections?: readonly PacketSection[]; test?: boolean }) {
  const unscored = props.items.filter((it) => it.unscored).length;
  // On a test, review questions from earlier units are scored apart from the unit's own questions.
  const review = props.test ? props.items.filter((it) => it.spiral).length : 0;
  const stretch = props.items.filter((it) => it.stretch).length;
  const groups = props.sections?.map((s) => ({ title: s.keyNote ? `${s.title} (${s.keyNote})` : s.title, items: s.items })) ?? [{ title: "", items: props.items }];
  return (
    <section class="print-page-break-before" data-testid="answer-key">
      <h2>{props.title} — Answer Key (Tutor / Admin Only)</h2>
      {unscored > 0 ? (
        <p class="print-instructions">
          Score this test out of {props.items.length - unscored}. The {unscored} questions marked “not scored” do not count.
        </p>
      ) : null}
      {stretch > 0 ? (
        <p class="print-instructions">
          Score this test out of {props.items.length - review - stretch}. The {stretch} questions marked “Stretch”{review > 0 ? ` and the ${review} marked “Spiral” (review of earlier units)` : ""} are scored separately. They do not decide whether the student passes.
        </p>
      ) : review > 0 ? (
        <p class="print-instructions">
          Score this test out of {props.items.length - review}. The {review} questions marked “Spiral” review earlier units: score them separately. They do not decide whether the student passes.
        </p>
      ) : null}
      {groups.map((g) => (
        <Fragment key={g.title}>
          {g.title ? <h3>{g.title}</h3> : null}
          <ol class="print-key-list">
            {g.items.map((it) => (
              <li key={it.number} value={it.number}>
                <AnswerKey problem={it.problem} /> <span class="print-key-skill">[{it.problem.skillId}{it.spiral ? " — Spiral" : it.stretch ? " — Stretch" : ""}]{it.unscored ? " (not scored)" : ""}</span>
              </li>
            ))}
          </ol>
        </Fragment>
      ))}
    </section>
  );
}

export function FormPacketView(props: { packet: FormPacket; staff: boolean; showKey?: boolean }) {
  const p = props.packet;
  const key = !!props.showKey && props.staff;
  const multi = p.sections.length > 1;
  // An online form is a letter ("A"); a paper version already carries its full label ("Paper A").
  const label = p.form.startsWith("Paper ") ? p.form : `Form ${p.form}`;
  const adaptive = p.sections.some((s) => s.alternate);
  const perStudent = adaptive ? Math.max(...p.items.map((i) => i.number)) : p.items.length;
  let tailShown = false;
  return (
    <PrintSheet testid="print-form">
      <PrintHeader title={`${p.courseTitle} — ${p.title} (${label})`} subtitle={`${label} · ${perStudent} items`} />
      {p.sections.map((s) => (
        <section key={s.id} data-section={s.id} {...(s.alternate ? { class: "print-page-break-before" } : {})}>
          {multi ? (
            <div class="print-section-banner">
              {s.title}
              {/calculator/i.test(s.title) ? "" : ` · ${CALCULATOR_LABEL[s.calculator]}`}
              {s.timeLimitMinutes ? ` · ${s.timeLimitMinutes} min` : ""}
            </div>
          ) : (
            <p class="print-instructions">{CALCULATOR_LABEL[s.calculator]}.</p>
          )}
          {s.instructions ? <p class="print-instructions">{s.instructions}</p> : null}
          {s.items.map((it) => {
            const banner = it.spiral && !tailShown;
            if (banner) tailShown = true;
            return (
              <div key={it.number}>
                {banner ? <div class="print-section-banner">Spiral Review (Prior Units)</div> : null}
                <ItemsList items={[it]} />
              </div>
            );
          })}
        </section>
      ))}
      {key ? <AnswerKeyPage title={`${p.title} ${label}`} items={p.items} test {...(adaptive ? { sections: p.sections } : {})} /> : null}
    </PrintSheet>
  );
}

export function PracticeSheetView(props: { sheet: PracticeSheet; staff: boolean; showKey?: boolean }) {
  const s = props.sheet;
  const spiral = s.items.length - s.spiralStart;
  return (
    <PrintSheet testid="print-practice">
      <PrintHeader
        title={`${s.courseTitle} — ${s.title}`}
        subtitle={`${s.items.length} problems${spiral > 0 ? ` (includes ${spiral} Spiral Review)` : ""} · Sheet #${s.seed}`}
      />
      <ItemsList items={s.items.slice(0, s.spiralStart)} />
      {spiral > 0 ? (
        <>
          <div class="print-section-banner">Spiral Review (Prior Units)</div>
          <ItemsList items={s.items.slice(s.spiralStart)} />
        </>
      ) : null}
      {props.showKey && props.staff ? <AnswerKeyPage title={s.title} items={s.items} /> : null}
    </PrintSheet>
  );
}

export function GuidedNotesView(props: { notes: GuidedNotes }) {
  const n = props.notes;
  return (
    <PrintSheet testid="print-notes">
      <PrintHeader title={`${n.courseTitle} — ${n.unitTitle} Guided Notes`} subtitle={`${n.skills.length} skills`} />
      {n.warmUp.length > 0 ? (
        <section class="print-item">
          <div class="print-section-banner">2-Problem Spiral Warm-Up (Prior Units)</div>
          <ItemsList items={n.warmUp} />
        </section>
      ) : null}
      {n.skills.map((s, i) => (
        <section key={s.id} class={i < n.skills.length - 1 ? "print-page-break" : ""} data-skill={s.id}>
          <h2>
            {s.id}: <RichText text={s.title} />
          </h2>
          {s.lesson ? (
            <>
              <div class="print-key-rule">
                <strong>Key Rule: </strong>
                {s.lesson.keyRule.label ? <RichText text={s.lesson.keyRule.label} /> : null}
                {s.lesson.keyRule.latex ? (
                  <div>
                    <TeX latex={s.lesson.keyRule.latex} display />
                  </div>
                ) : null}
                <RichText as="div" text={s.lesson.keyRule.summary} />
              </div>
              <ol>
                {s.lesson.steps.map((st, k) => (
                  <li key={k}>
                    <strong>
                      <RichText text={st.title} />
                    </strong>
                    : <RichText text={st.body} />
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p>Notes for this skill are not written yet. Use the box for your own worked example.</p>
          )}
          <div class="print-workspace-box print-notes-box" />
        </section>
      ))}
    </PrintSheet>
  );
}

export function FRQBookletView(props: { packet: FRQPacket; staff: boolean; showRubric?: boolean }) {
  const p = props.packet;
  const rubric = !!props.showRubric && props.staff;
  return (
    <PrintSheet testid="print-frq">
      <PrintHeader title={p.title} subtitle={`${p.subtitle ? `${p.subtitle} · ` : ""}Form ${p.form} · ${p.totalPoints} points · ${p.timeLimitMinutes} min`} />
      {p.typedNotationGuide ? (
        <p class="print-instructions">
          <RichText text={p.typedNotationGuide} />
        </p>
      ) : null}
      {p.sections.map((s) => (
        <section key={s.id} data-section={s.id}>
          <div class="print-section-banner">
            {s.title} · {s.allowedTools.length ? "Calculator allowed" : "No calculator"} · {s.timeLimitMinutes} min
          </div>
          {s.questions.map((q) => (
            <article key={q.number} class="print-frq-question">
              <h3>
                {q.number}. {q.title} ({q.points} pts)
              </h3>
              <RichText as="p" text={q.promptText} />
              {q.promptLatex ? <TeX latex={q.promptLatex} display /> : null}
              {q.visual ? <Visual spec={q.visual} /> : null}
              {q.parts.map((part) => (
                <div key={part.label} class="print-item">
                  <p>
                    <strong>({part.label})</strong> <RichText text={part.promptText} />
                    {part.promptLatex ? <TeX latex={part.promptLatex} /> : null}
                  </p>
                  <div class="print-frq-box" style={{ minHeight: `${part.workspaceHeightIn}in` }} />
                </div>
              ))}
            </article>
          ))}
        </section>
      ))}
      {p.referencePages.length > 0 ? (
        <section class="print-page-break-before">
          <h2>Reference</h2>
          {p.referencePages.map((r, i) => (
            <RichText key={i} as="p" text={r} />
          ))}
        </section>
      ) : null}
      {rubric ? (
        <section class="print-page-break-before" data-testid="frq-rubric">
          <h2>{p.title} — Scoring Rubric (Tutor / Admin Only)</h2>
          {p.sections.flatMap((s) =>
            s.questions.map((q) => (
              <table key={q.number} class="visual-table print-rubric">
                <caption>
                  Question {q.number}: {q.title}
                </caption>
                <thead>
                  <tr>
                    <th>Part</th>
                    <th>Points</th>
                    <th>Criteria</th>
                    <th>Partial credit</th>
                  </tr>
                </thead>
                <tbody>
                  {q.rubric.map((r, k) => (
                    <tr key={k}>
                      <td>{r.part}</td>
                      <td>{r.maxPoints}</td>
                      <td>
                        <RichText text={r.criteria} />
                        {r.exemplarLatex ? (
                          <div>
                            <TeX latex={r.exemplarLatex} />
                          </div>
                        ) : null}
                      </td>
                      <td>
                        <RichText text={r.epiScoring} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))
          )}
        </section>
      ) : null}
    </PrintSheet>
  );
}

/** Printable "Explain it" question sheet (page 1) and staff-only scoring guide (page 2). */
export function WrittenExplanationPrintView(props: {
  courseTitle: string;
  unitTitle: string;
  family: WrittenExplanation;
  version: ExplanationVersion;
  staff: boolean;
  showRubric?: boolean;
}) {
  const { family, version } = props;
  const rubric = !!props.showRubric && props.staff;
  return (
    <PrintSheet testid="print-explanation">
      <PrintHeader
        title={`${props.courseTitle} — ${family.unitId}: Explain it`}
        subtitle={`${props.unitTitle} · Version ${version.id}${version.audience === "tutor" ? " (Tutor Live)" : ""} · ${family.maxPoints} points · 5–10 min · Does not count toward passing`}
      />
      <p class="print-instructions">Write a clear explanation using facts, numbers, or examples from this question. Clear thinking earns the points — not spelling, grammar, or length.</p>
      <article class="print-frq-question">
        <h3>{family.title}</h3>
        <RichText as="p" text={version.prompt} />
        <div class="print-frq-box" style={{ minHeight: "4.5in" }} />
      </article>
      {rubric ? (
        <section class="print-page-break-before" data-testid="explanation-print-rubric">
          <h2>
            {family.unitId}: {family.title} — Scoring Guide (Tutor / Admin Only · Version {version.id})
          </h2>
          <table class="visual-table print-rubric">
            <thead>
              <tr>
                <th>Point</th>
                <th>Max</th>
                <th>Evidence required</th>
              </tr>
            </thead>
            <tbody>
              {family.criteria.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.label}</strong>
                  </td>
                  <td>{c.maxPoints}</td>
                  <td>
                    <RichText text={c.evidence} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div class="print-item">
            <h4>Full-credit sample ({family.maxPoints} / {family.maxPoints})</h4>
            <RichText as="p" text={version.fullCreditSample} />
          </div>
          <div class="print-item">
            <h4>Near-miss sample</h4>
            <RichText as="p" text={version.nearMissSample} />
            <p class="muted">
              <RichText text={version.nearMissNote} />
            </p>
          </div>
        </section>
      ) : null}
    </PrintSheet>
  );
}

const STAGE_MARK = ["[ ]", "[•]", "[P]", "[✓]"] as const;

/** Course wall roadmap: every skill with its stage mark ([P] Proficient, [✓] Verified). */
export function WallRoadmapView(props: { config: CourseConfig; state: SyncStateV2 }) {
  return (
    <PrintSheet testid="print-roadmap">
      <PrintHeader title={`${props.config.title} — Course Roadmap`} subtitle="[ ] not started · [•] learning · [P] proficient · [✓] verified" nameLine={false} />
      {props.config.units.map((u) => (
        <section key={u.id} class="print-item">
          <h3>
            {u.id}: {u.title}
          </h3>
          <ul class="print-roadmap-list">
            {u.skills.map((s) => (
              <li key={s.id}>
                {STAGE_MARK[props.state.skills[s.id]?.stage ?? 0]} {s.id} <RichText text={s.title} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PrintSheet>
  );
}

export interface CallSheetData {
  courseTitle: string;
  studentName: string;
  weeklyGoal: string;
  pins: Array<{ label: string; note: string }>;
  tuneUps: Array<{ skillId: string; title: string }>;
  recentChecks: Array<{ label: string; score: string }>;
}

export function CallSheetView(props: { data: CallSheetData }) {
  const d = props.data;
  return (
    <PrintSheet testid="print-call-sheet">
      <PrintHeader title={`${d.courseTitle} — 15-Min Check-In Call Sheet`} subtitle={`Learner: ${d.studentName}`} nameLine={false} />
      <p>
        <strong>Weekly goal:</strong> {d.weeklyGoal || "None set"}
      </p>
      <h3>Pinned Items ({d.pins.length})</h3>
      <ul>
        {d.pins.map((p, i) => (
          <li key={i}>
            {p.label}: {p.note || "Review during call"}
          </li>
        ))}
      </ul>
      <h3>Due for a Tune-Up ({d.tuneUps.length})</h3>
      <ul>
        {d.tuneUps.map((t) => (
          <li key={t.skillId}>
            {t.skillId} <RichText text={t.title} />
          </li>
        ))}
      </ul>
      <h3>Recent Checks</h3>
      <ul>
        {d.recentChecks.map((c, i) => (
          <li key={i}>
            {c.label}: {c.score}
          </li>
        ))}
      </ul>
      <h3>Call Notes</h3>
      <div class="print-workspace-box" />
    </PrintSheet>
  );
}

export interface PortfolioData {
  courseTitle: string;
  studentName: string;
  totalSkills: number;
  proficient: number;
  verified: number;
  rows: Array<{ assessment: string; form: string; score: string; pct: string; date: string }>;
}

export function PortfolioView(props: { data: PortfolioData }) {
  const d = props.data;
  return (
    <PrintSheet testid="print-portfolio">
      <PrintHeader title={`${d.courseTitle} — Mastery Portfolio Summary`} subtitle={`Learner: ${d.studentName}`} nameLine={false} />
      <p>
        Verified Mastered: {d.verified} / {d.totalSkills} · Proficient (awaiting a cold check): {d.proficient}
      </p>
      <table class="visual-table">
        <thead>
          <tr>
            <th>Assessment</th>
            <th>Form</th>
            <th>Score</th>
            <th>Accuracy</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {d.rows.map((r, i) => (
            <tr key={i}>
              <td>{r.assessment}</td>
              <td>{r.form}</td>
              <td>{r.score}</td>
              <td>{r.pct}</td>
              <td>{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </PrintSheet>
  );
}
