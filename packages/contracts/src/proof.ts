import { z } from "zod";

/**
 * A proof the student builds by choosing a statement and a reason for each line.
 *
 * `rules` is the whole logic of the question: with these earlier statements (`needs`), this `reason` shows this
 * statement (`shows`). List every rule that is true in the figure, including ones that start from what is being
 * proved: the checker uses those to explain circular reasoning. A rule with no `needs` is a fact the figure alone shows,
 * such as a pair of vertical angles. Any order the rules support is a right answer.
 */
export const STATEMENT_ID = /^s\d{1,2}$/;
export const REASON_ID = /^r\d{1,2}$/;
const StatementIdSchema = z.string().regex(STATEMENT_ID);
const ReasonIdSchema = z.string().regex(REASON_ID);

export const ProofRuleSchema = z.object({ reason: ReasonIdSchema, needs: z.array(StatementIdSchema), shows: StatementIdSchema });
export type ProofRule = z.infer<typeof ProofRuleSchema>;

export const ProofSchema = z
  .object({
    /** Statements to choose from, in the order shown, with the ones that do not belong. Rich text. */
    statements: z.array(z.object({ id: StatementIdSchema, text: z.string().min(1) })).min(3).max(14),
    /** Reasons to choose from, in the order shown. Rich text. */
    reasons: z.array(z.object({ id: ReasonIdSchema, text: z.string().min(1) })).min(2).max(14),
    givens: z.array(StatementIdSchema).min(1),
    /** The reason that is written beside a given statement. */
    givenReason: ReasonIdSchema,
    prove: StatementIdSchema,
    rules: z.array(ProofRuleSchema).min(1),
    /** Feedback for a wrong line this question expects. Without `statement`, it covers that reason anywhere it is unsupported. */
    mistakes: z.array(z.object({ statement: StatementIdSchema.optional(), reason: ReasonIdSchema, tag: z.string().min(1).max(64), feedback: z.string().min(1) })).default([]),
    /** One complete proof with no spare lines. Its length is the line count that early practice shows. */
    answer: z.array(z.object({ statement: StatementIdSchema, reason: ReasonIdSchema })).min(2)
  })
  .superRefine((p, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    const s = new Set(p.statements.map((x) => x.id));
    const r = new Set(p.reasons.map((x) => x.id));
    if (s.size !== p.statements.length || new Set(p.statements.map((x) => x.text)).size !== s.size) bad("statements", "Duplicate statement");
    if (r.size !== p.reasons.length || new Set(p.reasons.map((x) => x.text)).size !== r.size) bad("reasons", "Duplicate reason");
    if (![...p.givens, p.prove, ...p.rules.flatMap((x) => [...x.needs, x.shows]), ...p.answer.map((x) => x.statement), ...p.mistakes.flatMap((m) => m.statement ?? [])].every((id) => s.has(id))) bad("statements", "Unknown statement id");
    if (![p.givenReason, ...p.rules.map((x) => x.reason), ...p.answer.map((x) => x.reason), ...p.mistakes.map((m) => m.reason)].every((id) => r.has(id))) bad("reasons", "Unknown reason id");
    if (p.givens.includes(p.prove)) bad("prove", "The statement to prove cannot be given");
    if (p.rules.some((x) => x.reason === p.givenReason)) bad("rules", "Given is not a rule");
    if (p.rules.some((x) => x.needs.includes(x.shows))) bad("rules", "A rule cannot need what it shows");
  });
export type Proof = z.infer<typeof ProofSchema>;
