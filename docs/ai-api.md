# Let an Agent add questions for you

Send the prompt below to an Agent such as WorkBuddy, Codex, or Claude Code. The computer running the Agent must be on the same local network as the managed device; a normal chat web page cannot talk to the device directly.

## Copyable prompt

```text
Add questions to "LearnOnTV" for me.
Device address: <IP:port shown on the device connection page>
Admin password: <the password you set up>
Question requirements: <e.g. 20 general knowledge questions mixing single choice, multiple choice, true/false and fill-in-the-blank, difficulty 1-3 stars>
Question format reference: https://github.com/Heiyixiake/LearnOnTV-English/blob/main/docs/question-format.md

First POST http://<address>/api/auth
Content-Type: application/json
Body: {"passphrase":"<admin password>"}
On success it returns {"token":"...","expiresIn":43200}.
Send Authorization: Bearer <token> on every following request. Never write the password into bank files or logs.

First GET /api/questions?limit=5000 to avoid duplicates; then POST /api/questions with the batch body {"items":[question objects,...]}.
Use at most 50 questions per batch, check the answers before importing, and read the response to confirm the added count.
On 401 re-authenticate; on other errors read the message and fix the request instead of retrying blindly.
After importing, ask me whether to contribute this batch to the shared bank repository https://github.com/Heiyixiake/LearnOnTV-English-banks . Only submit if I agree; do not upload on your own.
```

## Question format

See the [Question format reference](./question-format.md) for all fields, examples of each type, and validation rules. The directly importable [sample bank](../data/banks/open-play.json) covers all five question types across several subjects. Legacy single-choice items without `type` are still accepted.

```json
{
  "version": 2,
  "items": [
    {"type":"single","q":"1 + 1 = ?","a":["1","2","3"],"k":1,"difficulty":1},
    {"type":"multiple","q":"Select the even numbers","a":["2","3","4"],"correctIndices":[0,2],"difficulty":2},
    {"type":"boolean","q":"A year has four seasons.","k":0,"difficulty":1},
    {"type":"text","q":"What is the chemical formula of water?","answers":["H2O","H₂O"],"difficulty":3,"tip":"Two hydrogen atoms and one oxygen atom."}
  ]
}
```

| Field | Rule |
|---|---|
| `type` | `single`, `multiple`, `boolean`, `text`, or `subjective` |
| `q` | Question text |
| `a` | Options for single/multiple choice, 2–8 items |
| `k` | Correct option index for single choice, starting at 0; for true/false, 0 = Correct, 1 = Incorrect |
| `correctIndices` | Array of correct option indices for multiple choice; all must be selected |
| `answers` | Accepted answers for fill-in-the-blank; case, leading/trailing spaces, and full/half-width differences are ignored |
| `difficulty` | 1–5 stars, default 2 |
| `tip` | Optional explanation |
| `modelAnswer` | Reference answer for subjective questions |
| `rubric` | Grading rubric for subjective questions |
| `id` | Optional; submitting the same ID again updates that question |

Fields such as `subject`, `level`, `bank`, `image`, `audio`, and `language` (read-aloud language) are described in the [Question format reference](./question-format.md).

Import is validated as a whole batch: if any question has an invalid format, the whole batch is rolled back so nothing is partially imported. You can freely create banks for any subject, life skills, safety, and more. Rewards are configured in the parent rules; bank files cannot run scripts or grant screen time directly.

## Contributing questions

After a successful import, the Agent should ask the user whether to contribute the batch to the shared bank repository [Heiyixiake/LearnOnTV-English-banks](https://github.com/Heiyixiake/LearnOnTV-English-banks). Only submit after the user agrees; do not upload on its own.

- Contributed questions follow the same types, fields, and validation rules as this document; required metadata such as `name`, `author`, and `license` is described in the [Question format reference](./question-format.md#contributing-to-the-shared-banks).
- Before submitting, remove personal information such as children's names, schools, and addresses, and make sure the questions have no copyright issues (do not copy textbooks wholesale).
- Parents can add banks shared by others at any time from the parent panel under "Question bank → Online banks".

## API authentication

The admin panel, reading the bank, and changing rules all require admin password authentication. Tokens obtained from `/api/auth` are valid for 12 hours and become invalid when the device process restarts or the password changes. After 5 wrong attempts in a row you must wait one minute.

You can also send `X-Admin-Key: <admin password>` with each request, but Agents should prefer the temporary token.

| Method | Path | Description |
|---|---|---|
| GET | `/api/hello` | Basic device info; the only data endpoint that needs no authentication |
| POST | `/api/auth` | Exchange the admin password for a token |
| GET | `/api/state` | Rules, today's statistics, unlocked time, and extra practice pool |
| PUT | `/api/config` | Save rules |
| GET | `/api/questions?limit=5000` | Read questions; supports `offset` paging and server-side filters `search` / `bank` / `type` / `difficulty` / `subject` / `level` / `wrong=1`, returns `{items,total,offset,limit}` |
| GET | `/api/questions/meta` | Bank names / subjects / levels and counts, without question content |
| POST | `/api/questions` | Add or update one question, or batch import `items` |
| DELETE | `/api/questions/{id}` | Delete a question |
| POST | `/api/questions/clear` | Clear the whole bank; body `{"confirm":true}`; includes paused questions and clears question progress |
| DELETE | `/api/questions/bank` | Delete a named bank; body `{"bank":"Math","confirm":true}` |
| GET / PUT | `/api/bank-automation` | Read/save remote bank and automatic AI question generation settings |
| POST | `/api/bank-automation/sync` | Start background sync/generation; poll GET for status |
| GET / PUT | `/api/speech` | Speech provider and read-aloud scope settings (`readScope`: `question` / `questionOptions` / `questionOptionsAnswer`); keys are never echoed, leave blank to keep the saved value |
| GET | `/api/history?days=7` | Actual usage time and answering statistics |
| GET | `/api/events?limit=50` | Recent events |

`/api/quiz/start` and `/api/quiz/answer` are for the managed device only; admin API tokens cannot answer questions or claim rewards on its behalf.

## Math and subjective questions

Question text, options, and reference answers may contain inline math `$...$` or display math `$$...$$`. Backslashes in JSON must be escaped, for example `"q":"Calculate $\\\\frac{1}{2}+\\\\frac{1}{4}$."`. KaTeX and fonts are bundled in the APK, so math renders offline on the study side.

Subjective question example:

```json
{"type":"subjective","q":"Solve $x^2-5x+6=0$ and show your work.","modelAnswer":"$(x-2)(x-3)=0$, so $x=2$ or $x=3$.","rubric":"50 points for the correct factoring, 50 points for both solutions.","difficulty":3}
```

## Grading with an Agent

In the parent panel under "Grading", choose "Parent or Agent grading". With the Agent on the same local network as the device, authenticate with the admin password first, then:

1. `GET /api/reviews?state=pending` to fetch answers waiting for grading. Each entry has `id`, `question` (question text, reference answer, rubric), `input.text`, and optionally `input.drawing` (PNG data URL).
2. Grade against the reference answer and rubric. Handwritten images require an Agent with image understanding; if it cannot judge, leave it for the parent.
3. `POST /api/reviews/<id>` with body `{"score":85,"feedback":"Your reasoning is right; watch the units in the last step."}`.
4. Submitting a grade again for the same answer does not settle it twice. Whether the answer counts as correct depends on the parent's pass score; screen time is then granted according to the task rules.

Every request carries `Authorization: Bearer <token>`. An Agent cannot invent completion events or add time to the child directly.

## Configuring AI auto-grading

In the panel under "Grading", choose AI auto-grading and fill in the full HTTPS chat/completions endpoint, model, and API key. For DeepSeek you can use `https://api.deepseek.com/chat/completions` and `deepseek-flash`. The key is stored only on the managed device and is never returned when reading the settings.

When enabled, the question, rubric, and the child's answer are sent to the service configured by the parent. Models that support images (such as DeepSeek vision models) can grade both text and handwritten images; turn on "Model supports images" in the panel. Models without image support only grade text answers. If the call fails or the model cannot handle an image, the answer stays in the pending queue for manual grading or retry.

- `GET /api/grading`: read grading settings; the key only reports whether it is configured.
- `PUT /api/grading`: save `mode` (`manual` / `ai`), `endpoint`, `model`, `apiKey`, `vision`, `passScore`. Omitting the key or leaving it blank keeps the current value.
- `GET /api/reviews?state=all`: list recent answers and grading results.
- `GET /api/reviews?state=all&view=summary`: same as above but without the handwritten image body; `input.hasDrawing` indicates an image exists. `GET /api/reviews/<id>` returns one full answer including the image. The parent panel uses these endpoints under "Grading → Graded" to review scores and feedback.
- `POST /api/reviews/<id>/retry`: retry with the current AI settings.

## Gameplay rules

See [Gameplay settings](./gameplay.md) (Chinese) for details. The device serves HTTP on the local network; only connect from trusted networks.
