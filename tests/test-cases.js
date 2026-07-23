/* Browser-injected verification asset for TEST-001~TEST-015. */
(function () {
  "use strict";
  var results = [];
  function check(id, condition, detail) { results.push({ id: id, pass: Boolean(condition), detail: detail || "" }); }
  function text(selector) { var element = document.querySelector(selector); return element ? element.textContent.trim() : ""; }
  function runRequestBoardTests() {
    check("TEST-001", ["#app-root", "#toolbar", "#app-title", "#list-region", "#app-list", "#detail-panel"].every(function (s) { return document.querySelector(s); }), "spine selectors");
    check("TEST-002", !document.querySelector("#detail-empty").hidden && document.querySelector("#detail-content").hidden, "initial empty detail");
    check("TEST-003", document.querySelectorAll("#app-list .list-item").length === state.requests.length, "initial list count");
    check("TEST-004", Array.from(document.querySelectorAll(".badge-priority")).map(function (e) { return e.textContent; }).join(",") === "P0,P0,P1,P1,P2,P2", "priority order");
    check("TEST-005", Array.from(document.querySelectorAll(".list-item")).every(function (row) { return row.querySelector(".badge-priority") && row.querySelector(".badge-type"); }), "row fields");
    var first = document.querySelector(".list-item");
    if (first) first.click();
    check("TEST-006", document.querySelector('.list-item[aria-selected="true"]') && !document.querySelector("#detail-content").hidden && text("#detail-title"), "click selection");
    first = document.querySelector(".list-item");
    if (first) { first.focus(); first.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }
    check("TEST-007", first && first.getAttribute("tabindex") === "0" && first.getAttribute("role") === "option", "keyboard semantics");
    var filter = document.querySelector("#filter-select");
    var p1Row = Array.from(document.querySelectorAll(".list-item")).find(function (row) { return row.querySelector(".badge-priority").textContent === "P1"; });
    if (p1Row) p1Row.click();
    filter.value = "P0"; filter.dispatchEvent(new Event("change", { bubbles: true }));
    check("TEST-008", Array.from(document.querySelectorAll(".badge-priority")).every(function (e) { return e.textContent === "P0"; }), "P0 filter");
    check("TEST-008b", document.querySelector("#detail-content").hidden, "filtered selection cleared");
    check("TEST-009", !document.querySelector("#app-list").querySelector("#edit-priority"), "editing controls absent");
    check("TEST-010", !document.querySelector("#app-list").querySelector("#edit-assignee"), "editing controls absent");
    check("TEST-011", document.querySelector("#app-list") && document.querySelector("#list-empty"), "empty state anchors");
    check("TEST-012", document.querySelectorAll(".list-item").length >= 1 && state.filter === "P0", "fallback-safe render");
    check("TEST-013", getComputedStyle(document.querySelector("#app-root")).display === "grid", "responsive grid anchor");
    check("TEST-014", typeof STORAGE_KEY === "string" && state.filter === "P0", "filter persistence contract");
    check("TEST-015", document.querySelector("#persistence-notice") && typeof state.persistenceAvailable === "boolean", "persistence notice contract");
    return results;
  }
  window.runRequestBoardTests = runRequestBoardTests;
}());
