# Rule-Based Content Filter

A small web application where users define rules that detect patterns in text and mark them visually. Rules are stored in a SQL database, text is processed by the backend, and the result is displayed with highlights and labels.

![The application with three rules and a processed text](docs/screenshot.png)

## Features

- Create rules and view all saved rules
- Three match types: contains, starts with, exact match
- Two actions: highlight with a chosen color, or tooltip with a label
- Text is sent to the backend, which evaluates every saved rule against it
- Several rules can apply to the same text
- The rules table shows how many times each rule matched

## Tech stack

| Part     | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19 + Vite                     |
| Backend  | Python + FastAPI                    |
| Database | SQLite (through Python's `sqlite3`) |

SQLite needs no installation or configuration. The database file `backend/rules.db` is created automatically the first time the backend starts.

## Requirements

- Python 3.10 or newer
- Node.js 20 or newer

## How to run

The application has two parts. Start each one in its own terminal.

### 1. Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API runs at http://localhost:8000. Interactive API documentation is at http://localhost:8000/docs.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server forwards every `/api` request to the backend on port 8000.

## How to use

1. In **Rule Management**, enter a keyword, choose a match type and an action, then press **Save Rule**.
2. In **Text Processing**, enter text and press **Process Text**.
3. The **Processed output** shows the text with highlights and labels. The rules table shows how many times each rule matched.

To reproduce the example from the assignment, create these rules:

| Keyword  | Match type | Action    | Color / Label |
| -------- | ---------- | --------- | ------------- |
| urgent   | Contains   | Highlight | red           |
| meeting  | Contains   | Highlight | blue          |
| deadline | Contains   | Tooltip   | IMPORTANT     |

Then process: `The meeting with the finance team is tomorrow. The deadline is urgent.`

## API

| Method | Endpoint       | Description                             |
| ------ | -------------- | --------------------------------------- |
| GET    | `/api/rules`   | Returns all rules                       |
| POST   | `/api/rules`   | Creates a rule                          |
| POST   | `/api/process` | Processes text with all the saved rules |

**Create a rule**

```json
POST /api/rules
{ "keyword": "urgent", "match_type": "contains", "action_type": "highlight", "color": "#e5484d" }
```

```json
POST /api/rules
{ "keyword": "deadline", "match_type": "contains", "action_type": "tooltip", "label": "IMPORTANT" }
```

Invalid input (empty keyword, unknown match type, highlight without a valid color, tooltip without a label) is rejected with status `422` and a message.

**Process text**

```json
POST /api/process
{ "text": "The deadline is urgent." }
```

```json
{
  "segments": [
    { "text": "The ",     "rule_ids": [],  "color": null,      "labels": [],            "end_labels": [] },
    { "text": "deadline", "rule_ids": [3], "color": null,      "labels": ["IMPORTANT"], "end_labels": ["IMPORTANT"] },
    { "text": " is ",     "rule_ids": [],  "color": null,      "labels": [],            "end_labels": [] },
    { "text": "urgent",   "rule_ids": [1], "color": "#e5484d", "labels": [],            "end_labels": [] },
    { "text": ".",        "rule_ids": [],  "color": null,      "labels": [],            "end_labels": [] }
  ],
  "matched_rules": [
    { "rule_id": 3, "count": 1 },
    { "rule_id": 1, "count": 1 }
  ]
}
```

## Database

One table, `rules`:

| Column        | Type    | Description                              |
| ------------- | ------- | ---------------------------------------- |
| `id`          | INTEGER | Primary key, auto-increment              |
| `keyword`     | TEXT    | Text to match                            |
| `match_type`  | TEXT    | `contains` / `startsWith` / `exact`      |
| `action_type` | TEXT    | `highlight` / `tooltip`                  |
| `color`       | TEXT    | Hex color, used by highlight rules       |
| `label`       | TEXT    | Label text, used by tooltip rules        |
| `created_at`  | TEXT    | Creation time, set by the database       |

`CHECK` constraints in the table allow only the valid match and action types, and require a color for highlight rules and a label for tooltip rules. All queries use parameters, so user input is never concatenated into SQL.

## How the requirements were interpreted

The assignment leaves a few points open. These are the decisions made:

**Match types work on words inside the text**, because the assignment says that "words matching rules should be highlighted or tagged".

| Match type  | Meaning                                              | Keyword `urgent` in "urgent, urgently, non-urgent" |
| ----------- | ---------------------------------------------------- | -------------------------------------------------- |
| Contains    | The keyword anywhere, also inside a longer word      | all three occurrences of `urgent`                  |
| Starts with | Whole words that begin with the keyword              | `urgent`, `urgently`, and the `urgent` after the hyphen |
| Exact match | The keyword as a whole word, not part of a longer one | `urgent` and the `urgent` after the hyphen (not `urgently`) |

- **Matching is case-insensitive.** `urgent` also matches `Urgent` and `URGENT`. The original casing is kept in the output.
- **The keyword is literal text.** Characters such as `.` or `$` have no special meaning.
- **Several rules can apply to the same text.** The backend cuts the text at every position where a match starts or ends, so each segment has a fixed set of rules. A word can be highlighted and carry a label at the same time, and matches that only partly overlap are handled as well.
- **Overlapping highlights:** if two highlight rules cover the same characters, the color of the rule that was created first is used. All labels are always shown.
- **Tooltips** are shown in two ways: the label is printed as a tag right after the matched text (as in the assignment example `deadline [IMPORTANT]`), and it also appears when hovering over the matched text.
- **The backend returns data, not HTML.** The text is returned as a list of segments and React renders them, so text entered by the user is never interpreted as markup.

## Project structure

```
backend/
  app/
    main.py        API endpoints
    database.py    SQLite table and queries
    schemas.py     Request/response models and validation
    processor.py   Rule matching and text segmentation
  requirements.txt
frontend/
  src/
    App.jsx                       Page layout and shared state
    api.js                        Calls to the backend
    components/RuleList.jsx       Table of existing rules
    components/RuleForm.jsx       Form to create a rule
    components/TextProcessor.jsx  Text input and submit
    components/ProcessedOutput.jsx  Rendering of the processed text
    styles.css
docs/
  screenshot.png
```
