// RFC 4180 CSV, as the card sheet exports it: comma-separated, fields with a
// comma, quote or line break wrapped in double quotes, quotes doubled inside.

export type CsvRow = Record<string, string>;

export function parseCsv(text: string): CsvRow[] {
  // An export saved with a UTF-8 byte order mark would otherwise put U+FEFF in
  // front of the first column's name, and every card would miss its "#".
  const records = parseRecords(text.replace(/^\uFEFF/, ""));
  const [header, ...rows] = records;
  if (header === undefined) {
    return [];
  }
  return rows
    .filter((row) => row.some((field) => field !== ""))
    .map((row) =>
      Object.fromEntries(header.map((name, i) => [name, row[i] ?? ""])),
    );
}

export function stringifyCsv(header: string[], rows: CsvRow[]): string {
  const lines = [
    header,
    ...rows.map((row) => header.map((name) => row[name] ?? "")),
  ];
  return (
    lines
      .map((fields) => fields.map((field) => quoteField(field)).join(","))
      .join("\n") + "\n"
  );
}

function parseRecords(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let i = 0;

  while (i < text.length) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 2;
        continue;
      }
      if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      i += 1;
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      record.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      record.push(field);
      records.push(record);
      record = [];
      field = "";
      if (char === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
    } else {
      field += char;
    }
    i += 1;
  }
  if (field !== "" || record.length > 0) {
    record.push(field);
    records.push(record);
  }
  return records;
}

function quoteField(field: string): string {
  return /[",\r\n]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field;
}
