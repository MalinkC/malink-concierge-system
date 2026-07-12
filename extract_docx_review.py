import json
import sys
from pathlib import Path

from docx import Document


path = Path(sys.argv[1])
doc = Document(path)

mode = sys.argv[2] if len(sys.argv) > 2 else "json"

if mode == "outline":
    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        style = paragraph.style.name if paragraph.style else ""
        if text and style.startswith("Heading"):
            print(f"{style}\t{text}")
    raise SystemExit(0)

if mode.startswith("section:"):
    target = mode.split(":", 1)[1]
    active = False
    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        style = paragraph.style.name if paragraph.style else ""
        if style == "Heading 1":
            if active:
                break
            active = text.startswith(target)
        if active and text:
            print(f"[{style}] {text}")
    raise SystemExit(0)

items = []
for index, block in enumerate(doc.element.body.iterchildren()):
    tag = block.tag.rsplit("}", 1)[-1]
    if tag == "p":
        from docx.text.paragraph import Paragraph

        paragraph = Paragraph(block, doc)
        text = paragraph.text.strip()
        if text:
            items.append({
                "type": "paragraph",
                "style": paragraph.style.name if paragraph.style else None,
                "text": text,
            })
    elif tag == "tbl":
        from docx.table import Table

        table = Table(block, doc)
        rows = []
        for row in table.rows:
            rows.append([cell.text.strip() for cell in row.cells])
        items.append({"type": "table", "rows": rows})

payload = {
    "source": str(path),
    "sections": len(doc.sections),
    "paragraphs": len(doc.paragraphs),
    "tables": len(doc.tables),
    "items": items,
}
print(json.dumps(payload, ensure_ascii=False, indent=2))
