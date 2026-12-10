/**
 * SIT725 – 5.3D Validation Tests (MANDATORY TEMPLATE)
 *
 * HOW TO RUN: (Node.js 18+ is required)
 *   1. Start MongoDB
 *   2. Start your server (npm start)
 *   3. node validation-tests.js
 *
 * DO NOT MODIFY:
 *   - Output format (TEST|, SUMMARY|, COVERAGE|)
 *   - test() function signature
 *   - Exit behaviour
 *   - coverageTracker object
 *   - Logging structure
 *
 * YOU MUST:
 *   - Modify makeValidBook() to satisfy your schema rules
 *   - Add sufficient tests to meet coverage requirements
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";

// =============================
// INTERNAL STATE (DO NOT MODIFY)
// =============================

const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};

// =============================
// OUTPUTS FORMAT (DO NOT MODIFY)
// =============================

function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// =============================
// HTTP HELPER
// =============================

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// =============================
// TEST REGISTRATION FUNCTION
// =============================

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  // treat missing or invalid tags as []
  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

// =============================
// STUDENT MUST MODIFY THESE
// =============================

function makeValidBook(id) {
  return {
    id,
    title: "Test Driven Development: By Example",
    author: "Kent Beck",
    year: 2002,
    genre: "Non-Fiction",
    summary: "A practical guide to writing the tests first and letting them shape clean, working code.",
    price: "49.95"
  };
}

function makeValidUpdate() {
  return {
    title: "Test Driven Development: By Example (Updated)",
    author: "Kent Beck",
    year: 2003,
    genre: "Non-Fiction",
    summary: "Updated edition notes: worked examples of red, green, refactor in small safe steps.",
    price: "54.50"
  };
}

// =============================
// REQUIRED BASE TESTS (DO NOT REMOVE)
// =============================

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // ---- T01 Valid CREATE ----
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // ---- T02 Duplicate ID ----
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // ---- T03 Immutable ID ----
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // ---- T04 Unknown field CREATE ----
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // ---- T05 Unknown field UPDATE ----
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });

  // =====================================
  // STUDENTS MUST ADD ADDITIONAL TESTS
  // =====================================
  //
  // Add tests covering:
  // - REQUIRED
  // - TYPE
  // - BOUNDARY
  // - LENGTH
  // - TEMPORAL
  // - UPDATE_FAIL
  //
  // Each test must include appropriate tags.
  //

  // ---- helpers for the extra tests (ids follow the rule: "b" + digits) ----
  let counter = 10;
  const nextId = () => `${uniqueId}${counter++}`;
  const without = (obj, key) => { const copy = { ...obj }; delete copy[key]; return copy; };
  const thisYear = new Date().getFullYear();
  const longText = (n) => "x".repeat(n);

  // ===== REQUIRED: every field must be present on CREATE =====
  await test({ id: "T06", name: "Missing title CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "title"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T07", name: "Missing author CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "author"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T08", name: "Missing year CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "year"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T09", name: "Missing genre CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "genre"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T10", name: "Missing summary CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "summary"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T11", name: "Missing price CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "price"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T12", name: "Missing id CREATE", method: "POST", path: createPath, expected: 400,
    body: without(makeValidBook(nextId()), "id"), tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T13", name: "Whitespace-only title CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), title: "     " }, tags: ["CREATE_FAIL", "REQUIRED"] });
  await test({ id: "T14", name: "Empty object CREATE", method: "POST", path: createPath, expected: 400,
    body: {}, tags: ["CREATE_FAIL", "REQUIRED"] });

  // ===== TYPE: no silent type conversion =====
  await test({ id: "T15", name: "Title as number CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), title: 12345 }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T16", name: "Author as array CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), author: ["Kent", "Beck"] }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T17", name: "Year as string CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), year: "2002" }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T18", name: "Year not an integer CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), year: 2002.5 }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T19", name: "Genre as boolean CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), genre: true }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T20", name: "Summary as object CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), summary: { text: "nested object" } }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T21", name: "Price as boolean CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: true }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T22", name: "Price not numeric CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: "twenty dollars" }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T23", name: "Id as number CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), id: 12345 }, tags: ["CREATE_FAIL", "TYPE"] });
  await test({ id: "T24", name: "Body is an array CREATE", method: "POST", path: createPath, expected: 400,
    body: [makeValidBook(nextId())], tags: ["CREATE_FAIL", "TYPE"] });

  // ===== Format / allowed values =====
  await test({ id: "T25", name: "Id wrong format CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), id: "book-7" }, tags: ["CREATE_FAIL"] });
  await test({ id: "T26", name: "Genre not in allowed list CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), genre: "Cooking" }, tags: ["CREATE_FAIL"] });
  await test({ id: "T27", name: "Author with invalid characters CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), author: "<script>alert(1)</script>" }, tags: ["CREATE_FAIL"] });
  await test({ id: "T28", name: "Author with accent allowed CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), author: "Charlotte Brontë" }, tags: [] });

  // ===== BOUNDARY: year and price limits =====
  await test({ id: "T29", name: "Year 1449 below minimum CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), year: 1449 }, tags: ["CREATE_FAIL", "BOUNDARY"] });
  await test({ id: "T30", name: "Year 1450 at minimum CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), year: 1450 }, tags: ["BOUNDARY"] });
  await test({ id: "T31", name: "Price 0.00 below minimum CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: "0.00" }, tags: ["CREATE_FAIL", "BOUNDARY"] });
  await test({ id: "T32", name: "Price 0.01 at minimum CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), price: "0.01" }, tags: ["BOUNDARY"] });
  await test({ id: "T33", name: "Price 999.99 at maximum CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), price: "999.99" }, tags: ["BOUNDARY"] });
  await test({ id: "T34", name: "Price 1000.00 above maximum CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: "1000.00" }, tags: ["CREATE_FAIL", "BOUNDARY"] });
  await test({ id: "T35", name: "Negative price CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: "-5.00" }, tags: ["CREATE_FAIL", "BOUNDARY"] });
  await test({ id: "T36", name: "Price with 3 decimals CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), price: "9.999" }, tags: ["CREATE_FAIL", "BOUNDARY"] });
  await test({ id: "T37", name: "Price as plain number CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), price: 15 }, tags: ["BOUNDARY"] });

  // ===== LENGTH: min/max string lengths =====
  await test({ id: "T38", name: "Title 201 chars CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), title: longText(201) }, tags: ["CREATE_FAIL", "LENGTH"] });
  await test({ id: "T39", name: "Title exactly 200 chars CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), title: longText(200) }, tags: ["LENGTH"] });
  await test({ id: "T40", name: "Author 1 char CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), author: "K" }, tags: ["CREATE_FAIL", "LENGTH"] });
  await test({ id: "T41", name: "Author 101 chars CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), author: "K".repeat(101) }, tags: ["CREATE_FAIL", "LENGTH"] });
  await test({ id: "T42", name: "Summary 19 chars CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), summary: longText(19) }, tags: ["CREATE_FAIL", "LENGTH"] });
  await test({ id: "T43", name: "Summary exactly 20 chars CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), summary: longText(20) }, tags: ["LENGTH"] });
  await test({ id: "T44", name: "Summary 1001 chars CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), summary: longText(1001) }, tags: ["CREATE_FAIL", "LENGTH"] });
  await test({ id: "T45", name: "Id 21 chars CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), id: "b" + "1".repeat(20) }, tags: ["CREATE_FAIL", "LENGTH"] });

  // ===== TEMPORAL: year cannot be in the future =====
  await test({ id: "T46", name: "Year next year CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), year: thisYear + 1 }, tags: ["CREATE_FAIL", "TEMPORAL"] });
  await test({ id: "T47", name: "Year far future CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), year: 9999 }, tags: ["CREATE_FAIL", "TEMPORAL"] });
  await test({ id: "T48", name: "Year current year CREATE", method: "POST", path: createPath, expected: 201,
    body: { ...makeValidBook(nextId()), year: thisYear }, tags: ["TEMPORAL"] });

  // ===== UNKNOWN_CREATE: only documented fields accepted =====
  await test({ id: "T49", name: "Mongo _id field CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), _id: "000000000000000000000001" }, tags: ["CREATE_FAIL", "UNKNOWN_CREATE"] });
  await test({ id: "T50", name: "Operator key $set CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), $set: { price: "0.01" } }, tags: ["CREATE_FAIL", "UNKNOWN_CREATE"] });
  await test({ id: "T51", name: "Field isAdmin CREATE", method: "POST", path: createPath, expected: 400,
    body: { ...makeValidBook(nextId()), isAdmin: true }, tags: ["CREATE_FAIL", "UNKNOWN_CREATE"] });

  // ===== UPDATE: valid update and 404 =====
  await test({ id: "T52", name: "Valid update", method: "PUT", path: updatePath(uniqueId), expected: 200,
    body: makeValidUpdate(), tags: [] });
  await test({ id: "T53", name: "Update non-existent book", method: "PUT", path: updatePath("b999999999999999"), expected: 404,
    body: makeValidUpdate(), tags: ["UPDATE_FAIL"] });

  // ===== IMMUTABLE: id can never change =====
  await test({ id: "T54", name: "Same id in body allowed UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 200,
    body: { ...makeValidUpdate(), id: uniqueId }, tags: ["IMMUTABLE"] });
  await test({ id: "T55", name: "Id change to existing book UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), id: "b1" }, tags: ["UPDATE_FAIL", "IMMUTABLE"] });
  await test({ id: "T56", name: "Original id still exists after T03", method: "GET", path: updatePath(uniqueId), expected: 200,
    body: undefined, tags: ["IMMUTABLE"] });

  // ===== UPDATE validation (same rules as CREATE) =====
  await test({ id: "T57", name: "Missing title UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: without(makeValidUpdate(), "title"), tags: ["UPDATE_FAIL", "REQUIRED"] });
  await test({ id: "T58", name: "Empty body UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: {}, tags: ["UPDATE_FAIL", "REQUIRED"] });
  await test({ id: "T59", name: "Blank author UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), author: "   " }, tags: ["UPDATE_FAIL", "REQUIRED"] });
  await test({ id: "T60", name: "Year as string UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), year: "2003" }, tags: ["UPDATE_FAIL", "TYPE"] });
  await test({ id: "T61", name: "Price as array UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), price: ["54.50"] }, tags: ["UPDATE_FAIL", "TYPE"] });
  await test({ id: "T62", name: "Title as number UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), title: 42 }, tags: ["UPDATE_FAIL", "TYPE"] });
  await test({ id: "T63", name: "Year below minimum UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), year: 1000 }, tags: ["UPDATE_FAIL", "BOUNDARY"] });
  await test({ id: "T64", name: "Price above maximum UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), price: "1500.00" }, tags: ["UPDATE_FAIL", "BOUNDARY"] });
  await test({ id: "T65", name: "Price zero UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), price: "0" }, tags: ["UPDATE_FAIL", "BOUNDARY"] });
  await test({ id: "T66", name: "Summary too short UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), summary: "Too short" }, tags: ["UPDATE_FAIL", "LENGTH"] });
  await test({ id: "T67", name: "Title too long UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), title: longText(250) }, tags: ["UPDATE_FAIL", "LENGTH"] });
  await test({ id: "T68", name: "Year in future UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), year: thisYear + 5 }, tags: ["UPDATE_FAIL", "TEMPORAL"] });
  await test({ id: "T69", name: "Genre not allowed UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), genre: "Gardening" }, tags: ["UPDATE_FAIL"] });

  // ===== UNKNOWN_UPDATE: only documented fields accepted =====
  await test({ id: "T70", name: "Mongo _id field UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), _id: "000000000000000000000001" }, tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"] });
  await test({ id: "T71", name: "Field createdAt UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), createdAt: "2020-01-01" }, tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"] });
  await test({ id: "T72", name: "Operator key $inc UPDATE", method: "PUT", path: updatePath(uniqueId), expected: 400,
    body: { ...makeValidUpdate(), $inc: { year: 1 } }, tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"] });

  // ===== Integrity check endpoint =====
  await test({ id: "T73", name: "Integrity check", method: "GET", path: "/api/integrity-check42", expected: 204,
    body: undefined, tags: [] });


  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});
