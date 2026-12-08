import fc from "fast-check";
import { expect, test } from "vitest";

import { parseCsv, stringifyCsv } from "./csv.utils.ts";

test("parseCsv reads quoted fields with commas, quotes and line breaks", () => {
  const rows = parseCsv(
    '#,Card,Note\n\'0,The Fool,"a, b ""c""\nd"\nI,The Magician,plain\n',
  );

  expect(rows).toStrictEqual([
    { "#": "'0", Card: "The Fool", Note: 'a, b "c"\nd' },
    { "#": "I", Card: "The Magician", Note: "plain" },
  ]);
});

test("parseCsv accepts CRLF line endings and skips blank lines", () => {
  const rows = parseCsv("a,b\r\n1,2\r\n\r\n3,4");

  expect(rows).toStrictEqual([
    { a: "1", b: "2" },
    { a: "3", b: "4" },
  ]);
});

test("parseCsv drops a UTF-8 byte order mark before the header", () => {
  const rows = parseCsv("\uFEFF#,Card\n'0,The Fool\n");

  expect(rows).toStrictEqual([{ "#": "'0", Card: "The Fool" }]);
});

test("stringifyCsv then parseCsv gives back the same rows", () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.record(
          { a: fc.string(), b: fc.string({ minLength: 1 }) },
          { noNullPrototype: true },
        ),
        { minLength: 1 },
      ),
      (rows) => {
        expect(parseCsv(stringifyCsv(["a", "b"], rows))).toStrictEqual(rows);
      },
    ),
  );
});
