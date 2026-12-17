"""Rule evaluation: finds where each rule matches and splits the text into segments.

The result is plain data (no HTML). The frontend decides how to draw it, so
user text is never injected into the page as markup.
"""

import re


def build_pattern(keyword: str, match_type: str) -> re.Pattern:
    """Turn a rule into a case-insensitive regular expression.

    contains   - the keyword anywhere, also inside a longer word
    startsWith - whole words that begin with the keyword
    exact      - the keyword as a whole word, not as part of a longer one
    """
    escaped = re.escape(keyword)
    if match_type == "contains":
        pattern = escaped
    elif match_type == "startsWith":
        pattern = rf"(?<!\w){escaped}\w*"
    elif match_type == "exact":
        pattern = rf"(?<!\w){escaped}(?!\w)"
    else:
        raise ValueError(f"Unknown match type: {match_type}")
    return re.compile(pattern, re.IGNORECASE)


def process_text(text: str, rules: list[dict]) -> dict:
    """Evaluate all rules against the text.

    Returns the text cut into consecutive segments. Cutting happens at every
    position where a match starts or ends, so each segment is covered by a
    fixed set of rules. That is what lets several rules apply to the same text.
    """
    # 1. Find every match of every rule as (start, end, rule).
    matches = []
    counts = {}
    for rule in rules:
        pattern = build_pattern(rule["keyword"], rule["match_type"])
        for found in pattern.finditer(text):
            matches.append((found.start(), found.end(), rule))
            counts[rule["id"]] = counts.get(rule["id"], 0) + 1

    # 2. Collect the cut points.
    cuts = {0, len(text)}
    for start, end, _ in matches:
        cuts.add(start)
        cuts.add(end)
    cuts = sorted(cuts)

    # 3. Build one segment between each pair of neighbouring cut points.
    segments = []
    for seg_start, seg_end in zip(cuts, cuts[1:]):
        rule_ids = []
        color = None
        labels = []
        end_labels = []
        for start, end, rule in matches:
            if not (start <= seg_start and end >= seg_end):
                continue
            if rule["id"] not in rule_ids:
                rule_ids.append(rule["id"])
            if rule["action_type"] == "highlight":
                # If several highlight rules overlap, the oldest rule wins.
                if color is None:
                    color = rule["color"]
            else:
                if rule["label"] not in labels:
                    labels.append(rule["label"])
                # The label is printed once, after the last segment of its match.
                if end == seg_end and rule["label"] not in end_labels:
                    end_labels.append(rule["label"])
        segments.append(
            {
                "text": text[seg_start:seg_end],
                "rule_ids": rule_ids,
                "color": color,
                "labels": labels,
                "end_labels": end_labels,
            }
        )

    matched_rules = [
        {"rule_id": rule_id, "count": count} for rule_id, count in counts.items()
    ]
    return {"segments": segments, "matched_rules": matched_rules}
