/**
 * Dev-only workbench (`/__workbench`): every item type interactive + print side by side, tools, and a full lesson.
 * Loaded through a DEV-guarded dynamic import, so production builds never include it.
 */
import { useState } from "preact/hooks";
import type { GradeResult, ProblemObject } from "@vdm/contracts";
import { scoreText } from "../exam/score-text.ts";
import { gradeItem, testCredit } from "../items/grade.ts";
import { ITEM_RENDERERS } from "../items/renderers.tsx";
import { LessonView } from "../lessons/LessonView.tsx";
import { resolveTools } from "../tools/resolve.ts";
import { ToolBar, ToolsProvider } from "../tools/Tools.tsx";
import { FIXTURES, GUIDES, LESSON, REFERENCE, stubEngine } from "./fixtures.ts";
import { SAMPLE_FIGURES } from "./geometry-samples.ts";
import { SkillBench } from "./SkillBench.tsx";
import { geoFigure } from "../visuals/geo-figure.ts";
import { solid3d } from "../visuals/plane-solid.ts";
import { CustomVisualsContext, Visual } from "../visuals/Visual.tsx";
import { useServices } from "../app/services.tsx";

const VISUALS = { "geo-figure": geoFigure, "sat-solid-3d": solid3d };
const CONFIG = { defaultTools: [], desmosGuides: GUIDES };

function ItemCard(props: { problem: ProblemObject; keypad: boolean }) {
  const p = props.problem;
  const r = ITEM_RENDERERS[p.itemType];
  const [value, setValue] = useState("");
  const [result, setResult] = useState<GradeResult | null>(null);
  const [struck, setStruck] = useState<Set<string>>(new Set());
  const [key, setKey] = useState(false);
  const [lineCount, setLineCount] = useState(false);
  const [locked, setLocked] = useState(false);
  const check = () => r.autoGraded && setResult(gradeItem(p, value));
  return (
    <section class="card stack-sm" data-fixture={p.itemType}>
      <div class="row-between">
        <span class="pill pill-indigo">{p.itemType}</span>
        <ToolBar resolved={resolveTools({ problem: p, config: CONFIG })} />
      </div>
      <div class="workbench-grid">
        <div class="stack-sm">
          {r.renderInteractive({
            problem: p,
            value,
            onChange: (v) => {
              setValue(v);
              setResult(null);
            },
            onSubmit: check,
            result,
            reveal: locked || result?.status === "correct",
            eliminated: struck,
            onToggleEliminate: (id) => {
              const next = new Set(struck);
              if (next.has(id)) next.delete(id);
              else next.add(id);
              setStruck(next);
            },
            showKeypad: props.keypad,
            locked,
            showLineCount: lineCount
          })}
          <div class="row-wrap">
            <button type="button" class="btn btn-primary btn-sm" disabled={!r.autoGraded} onClick={check}>
              Check
            </button>
            {p.proof ? (
              <>
                <label class="checkbox-row">
                  <input type="checkbox" checked={lineCount} onChange={() => setLineCount(!lineCount)} />
                  <span>Line count (early practice)</span>
                </label>
                <label class="checkbox-row">
                  <input type="checkbox" checked={locked} onChange={() => setLocked(!locked)} />
                  <span>Test review{locked ? `: credit ${scoreText(testCredit(p, value))}` : ""}</span>
                </label>
              </>
            ) : null}
          </div>
        </div>
        <div class="print-sheet stack-xs">
          <label class="checkbox-row">
            <input type="checkbox" checked={key} onChange={() => setKey(!key)} />
            <span>Answer key</span>
          </label>
          {r.renderPrint({ problem: p, number: 1, showAnswer: key })}
        </div>
      </div>
    </section>
  );
}

export default function Workbench() {
  const [keypad, setKeypad] = useState(false);
  const { courses } = useServices();
  return (
    <ToolsProvider desmosUrl="https://www.desmos.com/testing/collegeboard/graphing" guides={GUIDES} referenceSheet={REFERENCE}>
      <main class="hub-main stack-md" data-testid="workbench">
        <div class="row-between">
          <h1 class="hub-title">Workbench</h1>
          <label class="checkbox-row">
            <input type="checkbox" checked={keypad} onChange={() => setKeypad(!keypad)} />
            <span>Show keypads</span>
          </label>
        </div>
        <CustomVisualsContext.Provider value={VISUALS}>
          {Object.values(FIXTURES).map((p) => (
            <ItemCard key={p.id} problem={p} keypad={keypad} />
          ))}
          <section class="workbench-grid" data-testid="sample-figures">
            {SAMPLE_FIGURES.map((f) => (
              <figure key={f.title} class="card" style={{ margin: 0 }}>
                <figcaption>
                  <strong>{f.title}</strong>
                </figcaption>
                <Visual spec={f.spec} />
              </figure>
            ))}
          </section>
        </CustomVisualsContext.Provider>
        <section class="card">
          <LessonView lesson={LESSON} courseId="workbench" engine={stubEngine} />
        </section>
        <SkillBench courses={courses} />
      </main>
    </ToolsProvider>
  );
}
