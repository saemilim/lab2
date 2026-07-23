# Test asset

`test-cases.js` is a standalone browser-injected verification asset for the resolved TEST-001~TEST-015 contract. Load `index.html`, inject the file in DevTools, then run `runRequestBoardTests()`; it returns `{id, pass, detail}` records.

TEST-009/010 are retained as negative checks for DEC-001: edit controls must not exist. TEST-014 is the local-server persistence contract; TEST-015 covers the unavailable-storage fallback anchor.
