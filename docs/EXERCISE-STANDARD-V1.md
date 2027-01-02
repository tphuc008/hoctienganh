# Exercise Standard V1 — content first, shared engines
Status: implemented incrementally. Existing routes, question IDs, keys, permissions, scoring and print policies remain canonical.

## Authoring contract
New exercises use **JSON data only** and a single catalogue entry in `tutor/content/catalog.json`. Do not create per-exercise HTML/CSS/JavaScript. Use the public standalone Tutor runner at `tutor/?exercise=<id>`; existing deep links remain supported. Shared modules contain no exercise-specific text. Existing main-site families keep their current engine and draft/score contracts; migrate without changing pedagogical behavior. A shared registry distinguishes input type, page layout and feedback policy. No new dependencies or database changes.

## Catalogue
| Type ID | Required input-specific fields | Answer contract | Component |
|---|---|---|---|
| mcq-single | options[{id,text}] | option ID | choice |
| mcq-multiple | options[{id,text}], selectCount | array of distinct IDs | multi-choice |
| gap-fill | prompt, optional wordLimit | accepted string array | text |
| true-false | prompt | "true" or "false" | choice |
| true-false-not-given | prompt | "true", "false", "not-given" | choice |
| yes-no-not-given | prompt | "yes", "no", "not-given" | choice |
| matching | prompt, options[{id,text}] | option ID (one item per question; shared options may repeat) | select |
| word-formation | prompt, root | accepted string array | text |
| sentence-transformation | prompt, optional cue | accepted string array | text |
| trio | sentences (exactly 3) | accepted string array | text |
| error-correction | prompt | accepted string array | text |
| sentence-ordering | options[{id,text}] | ordered array of every ID | ordering |
| dictation | prompt, optional time | accepted string array | text |
| speaking-prompt | prompt, optional clues[] | omitted; manual | notes |
| writing-task | prompt, optional clues[] and wordLimit | omitted; manual | textarea |

A manual exercise can omit the key on objective questions (e.g. a source with no verified answers). Never infer an answer from missing source evidence. An auto exercise must have all required verified keys. Stable option IDs are independent of visible A/B/C letters.

## Layout registry
- **focus-mode**: one question at a time, navigation map and progress.
- **listening-split**: YouTube video or authorized audio + sections; questions on right. Optional answer timestamps use seconds; `time` is the start and `timeEnd` may mark the end of a range. The shared renderer shows them with released answers. Do not invent timestamps.
- **reading-split**: passage left, questions right; independent scroll.
- **exam-workspace**: all questions, section navigation, submit/review.
- **speaking-practice**: cue cards, guiding clues, learner notes; record/send separately, no fabricated speaking score.
- **writing-practice**: prompt and clues, answer area, word count, export; teacher review.

A type is not a layout. Select a template based on the learning activity, not an arbitrary new design. Use the established Blue Academic tokens, accessible controls, responsive layout and shared feedback states. Existing HSG Full Explanation, Trio Focus, Word Formation, Grammar Studio, Smart Reading V2 and print engines retain their specialized layouts and logic.

## JSON shape (schemaVersion 1)
```json
{
  "schemaVersion": 1,
  "id": "reflexive-pronouns-01",
  "title": "Reflexive Pronouns",
  "skill": "grammar",
  "level": "A2",
  "template": "focus-mode",
  "grading": "auto",
  "feedback": "submit",
  "sections": [
    { "id": "s1", "title": "Practice", "questions": [
      { "id": "q1", "type": "mcq-single", "prompt": "She taught ___ English.",
        "options": [{"id":"a","text":"her"},{"id":"b","text":"herself"}],
        "answer": "b" }
    ] }
  ]
}
```
- IDs: lower-case ASCII letters/digits and hyphens/underscores; stable, unique across each exercise.
- `skill`: listening, vocabulary, grammar, reading, speaking, writing, exam.
- `grading`: auto (verified answer keys, all items objectively scorable) or manual (no numerical score).
- `feedback`: submit (locked after submission, separate review) or immediate (per-question check, editable until checked).
- `media`: listening supports `{kind:"youtube",id:"11-character-video-id"}`, a relative authorized audio URL with `kind:"audio",src`, or a validated Apple Podcasts episode embed with `kind:"apple-podcasts",src`. No arbitrary HTML; question timestamps use seconds in `time` and optional `timeEnd` for a range.
- `passage`: array of nonempty paragraphs for reading; `sections[].notes` optional blocks `{heading,rows}` with {question-id} slots for gap-fill. Every gap occurs once. `instructions`, `source`, `clues`, `context`, `root`, `cue` optional plain text.
- Structured public solutions use `solution:{quickReason,evidence[],reasoning,analysis:[{id,text}],examples:[{id,en,vi}],application}` (plain text, option IDs). The shared ExplanationV1 renderer receives only allowed fields after answer release. Solutions are governed by [EXPLANATION-STANDARD-V1.md](EXPLANATION-STANDARD-V1.md). Only publish authorized public keys; no protected Teacher/Lesson Plans keys in JSON. If full evidence/analysis is absent, use `explanationStatus:"needs_review"`, never fabricate an explanation. Existing explanation renderers and unlock rules remain unchanged.
- Drafts for standalone Tutor are device-local, not account/server records. Use `LearningCore` for authenticated main-site activity. Standalone Tutor is not a substitute for the existing authenticated School/HSG or progress dashboards. Never mix the two or count manual exports in streaks. Legacy Social Media draft key and deep link are preserved.
- Public catalogue descriptors declare `id,skill,title,level,file,total`; metadata is validated against the actual JSON. New content must pass `node --test tests/exercise-standard.test.cjs` and the browser journeys. Stable IDs and draft fingerprints guard against changed content.

## Legacy registry and migration order
| Existing family | Canonical renderer | Existing contract |
|---|---|---|
| Vocabulary/unit and basic grammar | app/quiz-controller.js + core/main-quiz-state.js | q/o/a, levelConfig, mastery |
| HSG Vocabulary MCQs | features/hsg-topic-practice.js | stem/options/answer/fullExplanation |
| HSG Trio | features/trio-focus.js | TrioBank, context transfer |
| HSG Word Formation | features/word-formation.js | WordFormationBank, word families |
| Reading Smart V2 | features/reading-docs-engine.js | SMART_READING_BANK, timed submission |
| Listening main | features/listening-engine.js | original PARTS, LearningCore.attachListening, per-part |
| Grade 6 Units 1–3 | features/grade6-unit-engine.js | per-unit data + configuration; same LearningCore draft keys |
| School/exams | existing ContentManifest handlers, HSGPartSystem and HSGWorkspaceV1 | preserve access and scoring |
| Tutor | core/exercises + ui/templates + tutor/content | standardized schema, local drafts |

The registry is not permission to convert all legacy data blindly. Use existing optimized engines in their families; migrate a renderer only after matching behavior, existing route/DOM identifiers, draft and submission contract. Shared legacy Listening and the Grade 6 worksheet engine are migrated; old Reading/HSG and teacher-specific modes keep their proven engines. No change to print/export PDF policies.

## Grade 6 shared legacy engine (Phase 7)
- Use `Grade6UnitEngine.create(config)` rather than copying a renderer. Unit 1–3 keep the existing wrappers, data files, public route IDs, selectors, and LearningCore draft keys (`grade6/grade6-unit-N`).
- Unit configuration declares `unit`, `title`, `exampleMode` (translation or meaning), optional IPA overrides, and optional structured grammar comparison. Question banks retain their original `kind/q/o/a/answers` data format. New worksheets should use the same engine or the standardized Tutor format, not duplicate UI code.
- The engine owns all tabs, search, answer capture, grading, explanations (including exact source evidence), independent practice sets, reset, and shared styles. Incomplete multi-slot answers cannot be checked after a reload. Ambiguous keys, transformations and essays remain ungraded.
- Run `npm test` plus the Chromium Grade 6 journey before modifying any shared behavior. CI runs on the preview branch before promoting to main.

## Main-site modular engine (Phase 8)
- `index.html` owns the document shell and ordered script links only; no inline application code.
- `app/quiz-context.js` owns the active bank, set selection, adaptive pools and learner-scoped vocabulary mastery progress.
- `core/main-quiz-state.js` owns mastery attempt creation, validation/restoration, multiple-choice and input grading, guarded skip/navigation, serialized response state and score summary. It has no DOM, network or storage dependency.
- `app/quiz-controller.js` connects that engine to the existing view, LearningCore drafts and LearningFlow tracking. Keep identity, source fingerprint, answer keys and submission contracts stable.
- `app/bank-explanations.js` owns the legacy explanatory formatters. `app/catalogue.js`, `app/router.js`, `app/account-access.js`, `app/teacher-routes.js`, and `app/bootstrap.js` own their corresponding application responsibilities. Classic-script bindings remain for existing UI callbacks and print integration.
- ContentManifest loads each bank and its explicitly declared prerequisites once, when accessed. Grade 12 review loads its seven source units first; Unit 7's latest set patch is preserved. Keep source banks unmodified, normalize a view copy. No new content needs a change to the app scripts.
- This is incremental migration: the public Tutor JSON engine and the authenticated mastery core have different scoring and draft policies. Do not merge those policies or migrate specialist modules without compatibility tests.

## Authoring checklist
1. Identify type + template + grading. Reuse existing type IDs.
2. Populate JSON only; register one descriptor. No custom renderer/styles for a known type.
3. Verify keys, sources and explanations; manual if unverified, teacher-reviewed for open tasks.
4. Validate IDs, options, accepted variants, and section counts.
5. Run unit/unit-browser checks and record baseline failures; never weaken tests to hide a regression.
6. New genuinely unsupported interaction requires explicit type extension and regression tests.
