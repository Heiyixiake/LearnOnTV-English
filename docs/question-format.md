# Question Format Reference

Complete format guide for creating questions for LearnOnTV, for parents and other AI agents. See the sample file [data/banks/open-play.json](../data/banks/open-play.json): 24 questions covering 5 question types and several subjects at different difficulties.

## Minimal example

```json
{
  "version": 2,
  "items": [
    {"type":"single","q":"1 + 1 = ?","a":["1","2","3"],"k":1,"difficulty":1}
  ]
}
```

`items` can also be written directly as an array (`[{...},{...}]`). Legacy questions without `type` are treated as single choice.

## The five question types

| type | Description | Answer fields |
|---|---|---|
| `single` | Single choice; exactly one correct option | `a`, `k` |
| `multiple` | Multiple choice; all correct options must be selected | `a`, `correctIndices` |
| `boolean` | True/false; options are fixed to Correct / Incorrect | `k` (0 = Correct, 1 = Incorrect) |
| `text` | Fill-in-the-blank; compared against accepted answers | `answers` |
| `subjective` | Open response typed or handwritten by the child, graded by a parent or AI | `modelAnswer`, `rubric` |

## Fields

| Field | Required | Rule |
|---|---|---|
| `type` | No | Defaults to `single`; must be one of the five types above |
| `q` | Yes | Question text, 1–5000 characters; no HTML |
| `a` | Required for single/multiple | Option array, 2–8 non-empty strings |
| `k` | Required for single/boolean | Correct option index, starting at 0 |
| `correctIndices` | Required for multiple | Array of correct option indices, e.g. `[0,2]` |
| `answers` | Required for text | Accepted answer array, at least one; ignores case, leading/trailing spaces, and full/half-width differences |
| `modelAnswer` | Recommended for subjective | Reference answer; main basis for AI grading |
| `rubric` | Recommended for subjective | Grading rubric; best to list the points for each part |
| `difficulty` | No | 1–5 stars, default 2; affects star rewards |
| `tip` | No | Explanation shown when an answer is wrong or when "wrong-answer explanation pause" is on |
| `subject` | No | Subject, e.g. Math, English Language Arts, Science, Social Studies, Geography, Safety; defaults to "General knowledge" |
| `level` | No | Grade level, e.g. Grade 1, Grade 2 …; empty means any level |
| `bank` | No | Bank name, 1–64 characters; defaults to "Default bank" |
| `image` | No | Question image: `https://` / `http://` link, or `data:image/png;base64,...` (≤ 500 KB) |
| `audio` | No | Question audio: `https://` / `http://` link |
| `language` | No | Read-aloud language: `zh-CN`, `zh-HK`, `zh-TW`, `en-US`, `en-GB`; empty follows the system |
| `id` | No | Question ID; submitting the same ID overwrites the original question, useful for updates |

When importing, if a question has no `subject`, `level`, or `bank`, the panel fills them in from the category selected in the import dialog; values already in the JSON take priority.

## Examples by type

### Single choice

```json
{"type":"single","q":"Calculate $\\frac{3}{4}-\\frac{1}{4}$.","a":["$\\frac{1}{4}$","$\\frac{1}{2}$","$\\frac{3}{8}$"],"k":1,"difficulty":2,"tip":"The denominators are the same, so subtract the numerators.","subject":"Math","level":"Grade 3"}
```

### Multiple choice

```json
{"type":"multiple","q":"Which of these animals are mammals?","a":["Whale","Bat","Penguin","Dolphin"],"correctIndices":[0,1,3],"difficulty":2,"tip":"Penguins are birds.","subject":"Science","level":"Grade 3"}
```

### True/false

`a` is fixed to Correct / Incorrect and does not need to be written; `k` = 0 means the statement is true, 1 means false.

```json
{"type":"boolean","q":"Earth is the planet closest to the Sun in the solar system.","k":1,"difficulty":2,"tip":"Mercury is closest to the Sun.","subject":"Science","level":"Grade 5"}
```

### Fill-in-the-blank

Answers are checked one by one in order; matching any one counts as correct. List every equivalent spelling yourself, e.g. `["H2O","H₂O"]`.

```json
{"type":"text","q":"What is the chemical formula of water?","answers":["H2O","H₂O"],"difficulty":2,"tip":"Two hydrogen atoms and one oxygen atom.","subject":"Science","level":"Grade 5"}
```

A question can declare its read-aloud language:

```json
{"type":"text","q":"How do you say 'thank you' in French?","answers":["merci"],"difficulty":1,"subject":"English Language Arts","language":"en-US"}
```

### Subjective

The child answers with the keyboard or handwriting pad; answers go to "Grading → Pending" for a parent to grade or for AI grading. Without `modelAnswer` and `rubric`, AI grading is unlikely to be consistent.

```json
{"type":"subjective","q":"Solve $x^2-5x+6=0$ for $x$ and show your steps.","modelAnswer":"$(x-2)(x-3)=0$, so $x=2$ or $x=3$.","rubric":"50 points for correct factoring, 50 points for finding all solutions.","difficulty":3,"subject":"Math","level":"Grade 8"}
```

## Math

Question text, options, and answers may contain inline math `$...$` and display math `$$...$$`; the study side renders them offline with KaTeX. Backslashes in JSON must be escaped: write `"$\\frac{1}{2}$"` in the file to display $\frac{1}{2}$ on screen.

## Validation rules

Import is a single transaction: if any question is invalid, the whole batch is rolled back, never partially imported.

- 1–50000 questions per import; a single file must not exceed 20 MB.
- Question text cannot be empty and is at most 5000 characters.
- Single choice, multiple choice, and true/false need 2–8 non-empty options, and answer indices must be in range.
- Fill-in-the-blank needs at least one non-empty answer.
- `difficulty` must be 1–5.
- `bank` must be 1–64 characters.
- `image` and `audio` can only be `http(s)://` links (≤ 2048 characters); `image` also accepts base64 starting with `data:image/`.
- `language` can only be `""`, `zh-CN`, `zh-HK`, `zh-TW`, `en-US`, `en-GB`.

## Authoring tips

- Spread difficulty over 1–5 stars: mostly 1–3 stars per set with the occasional 4–5 star question; stars affect reward time.
- Give every question a `tip` so mistakes can be explained clearly.
- Multiple choice needs at least two correct options so guessing one option cannot pass. True/false statements must be unambiguous.
- List several equivalent answers for fill-in-the-blank (abbreviations, with or without units, etc.).
- Split the `rubric` into point values for subjective questions; AI grading follows them. Keep answers short enough to type on a TV.
- Use plain text and math in question text; no HTML or large tables. Use an `image` link when a picture is needed.
- Keep `subject`, `level`, and `bank` wording consistent: the parent panel and rules filter questions by these fields.
- Do not copy `id` values from examples: all questions sharing one `id` overwrite each other. Usually leave `id` empty and let the app generate it.

## Common errors

| Error message | Cause |
|---|---|
| Unsupported question type | `type` is something like `choice` or `fill`; only the five types are accepted |
| Needs 2–8 options | Fewer than 2 or more than 8 options, or an empty option |
| Answer index out of range | `k` / `correctIndices` was counted from 1, or points to a missing option |
| Select the correct answer | Multiple-choice `correctIndices` is empty |
| Fill-in-the-blank needs at least one accepted answer | `answers` is missing or all empty strings |
| Difficulty must be 1–5 stars | `difficulty` is out of range, e.g. 0 or 6 |
| Invalid image or audio URL | Not an `http(s)://` link, or base64 image exceeds 500 KB |
| Read-aloud/recognition language is not supported | `language` is not in the allowed list |

## Importing

- Parent panel "Question bank → Import": supports JSON, Word, text-based PDF, and plain text files; parses and previews first, then imports after you confirm.
- Parent panel "Question bank → Online banks": add banks shared by others directly; duplicate questions are skipped.
- Agents: `POST /api/questions` with body `{"items":[...]}`; see [Questions and grading API](./ai-api.md).

## Contributing to the shared banks

Good questions can be shared: the shared bank repository [Heiyixiake/LearnOnTV-English-banks](https://github.com/Heiyixiake/LearnOnTV-English-banks) collects them, and parents can add them with one click in the panel under "Question bank → Online banks".

- Put files in the `banks/` directory with `version` = 2. `name`, `author`, and `license` are required; `license` should be CC BY 4.0 or CC BY-SA 4.0.
- After merging, the repository's `index.json` is updated automatically; refresh the online banks in the app to see them.
- See CONTRIBUTING.md in the repository for how to submit: open a Pull Request, or an issue with the JSON file attached.

When an AI Agent creates questions: after importing them into the device, ask the user whether to contribute the batch, and only prepare the submission after the user agrees. Questions must not contain children's names, schools, or addresses.
