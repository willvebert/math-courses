/**
 * Dev-only Skill Bench (part of `/__workbench`): any registered course's skill across 10 seeds in Light, Dark
 * and Print side by side, every misconception trigger checked against the kernel grader, and every Micro-Lab.
 */
import { useEffect, useMemo, useState } from "preact/hooks";
import type { CourseModule, MicroLab, ProblemObject, Surface } from "@vdm/contracts";
import type { CourseEntry } from "@vdm/courses/registry.ts";
import { gradeItem } from "../items/grade.ts";
import { ItemPrint, ItemView } from "../items/renderers.tsx";
import { MicroLabHost } from "../lessons/MicroLab.tsx";

export interface TriggerCheck {
  input: string;
  expectedTag: string;
  gotTag: string | null;
  ok: boolean;
}

/** Every distractor and `misconceptions[]` entry, graded: the kernel must report the authored tag. */
export function misconceptionTriggers(p: ProblemObject): TriggerCheck[] {
  const out: TriggerCheck[] = [];
  for (const c of p.choices ?? []) {
    if (c.isCorrect || !c.misconceptionTag) continue;
    const got = gradeItem(p, c.id).misconceptionTag;
    out.push({ input: c.id, expectedTag: c.misconceptionTag, gotTag: got, ok: got === c.misconceptionTag });
  }
  for (const m of p.misconceptions) {
    const got = gradeItem(p, m.match).misconceptionTag;
    out.push({ input: m.match, expectedTag: m.tag, gotTag: got, ok: got === m.tag });
  }
  return out;
}

const noop = () => undefined;

function SeedRow(props: { problem: ProblemObject }) {
  const p = props.problem;
  const triggers = misconceptionTriggers(p);
  const key = gradeItem(p, p.answer.canonical).status;
  return (
    <section class="card stack-sm" data-seed={p.seed}>
      <div class="row-wrap">
        <span class="pill pill-indigo">{p.itemType}</span>
        <span class="muted">seed {p.seed}</span>
        <span class={`pill ${key === "correct" || !p.answer.canonical ? "pill-teal" : "pill-error"}`}>key grades {p.answer.canonical ? key : "n/a"}</span>
        {triggers.map((t, i) => (
          <span key={i} class={`pill ${t.ok ? "pill-teal" : "pill-error"}`} title={`input "${t.input}" → ${t.gotTag ?? "no tag"}`}>
            {t.ok ? "✓" : "✗"} {t.expectedTag}
          </span>
        ))}
      </div>
      <div class="skill-bench-cols">
        {(["light", "dark"] as const).map((theme) => (
          <div key={theme} data-theme={theme} class="skill-bench-theme">
            <ItemView problem={p} value="" onChange={noop} reveal={false} />
          </div>
        ))}
        <div class="print-sheet">
          <ItemPrint problem={p} number={1} showAnswer />
        </div>
      </div>
    </section>
  );
}

export function SkillBench(props: { courses: readonly CourseEntry[] }) {
  const [courseId, setCourseId] = useState(props.courses[0]?.id ?? "");
  const [module, setModule] = useState<CourseModule | null>(null);
  const [skillId, setSkillId] = useState("");
  const [surface, setSurface] = useState<Surface>("study");
  const [start, setStart] = useState(1);
  const [labs, setLabs] = useState<MicroLab[]>([]);

  useEffect(() => {
    const entry = props.courses.find((c) => c.id === courseId);
    if (!entry) return;
    let live = true;
    void entry.load().then(async (m) => {
      if (!live) return;
      setModule(m);
      setSkillId(m.config.units[0]?.skills[0]?.id ?? "");
      const all = await Promise.all(m.config.units.map((u) => m.microlabs?.(u.id) ?? Promise.resolve([])));
      if (live) setLabs(all.flat());
    });
    return () => {
      live = false;
    };
  }, [courseId]);

  const problems = useMemo(() => {
    if (!module || !skillId) return [];
    return Array.from({ length: 10 }, (_, i) => module.engine.generate(skillId, start + i, { surface }));
  }, [module, skillId, surface, start]);

  return (
    <section class="card stack-md" data-testid="skill-bench">
      <h2>Skill Bench</h2>
      <div class="row-wrap">
        <select value={courseId} onChange={(e) => setCourseId((e.currentTarget as HTMLSelectElement).value)} aria-label="Course">
          {props.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select value={skillId} onChange={(e) => setSkillId((e.currentTarget as HTMLSelectElement).value)} aria-label="Skill">
          {module?.config.units.flatMap((u) =>
            u.skills.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} {s.title}
              </option>
            ))
          )}
        </select>
        <select value={surface} onChange={(e) => setSurface((e.currentTarget as HTMLSelectElement).value as Surface)} aria-label="Surface">
          {(["study", "drill", "exam", "print"] as const).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label class="row-wrap">
          <span class="muted">First seed</span>
          <input type="number" class="input-sm" value={start} min={0} onInput={(e) => setStart(Math.max(0, Number((e.currentTarget as HTMLInputElement).value) || 0))} aria-label="First seed" />
        </label>
      </div>
      {problems.map((p) => (
        <SeedRow key={`${p.skillId}:${p.seed}:${surface}`} problem={p} />
      ))}
      {labs.length > 0 ? (
        <div class="stack-md" data-testid="bench-labs">
          <h3>Micro-Labs</h3>
          {labs.map((lab) => (
            <MicroLabHost key={lab.id} lab={lab} seed={start} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
