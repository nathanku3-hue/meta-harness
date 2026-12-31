"use strict";

function fail(message) {
  const error = new Error(message);
  error.code = "MH_OWNER_TURN";
  throw error;
}

function resolveMissionWrite({ currentMission, rawTurn }) {
  if (!currentMission) return Object.freeze({ type: "ESTABLISH" });

  const goalChange = parseExplicitGoalChange(rawTurn);
  if (goalChange) {
    return Object.freeze({
      type: "REPLACE",
      replacementObjective: goalChange.replacementObjective,
      advance: goalChange.advance,
    });
  }

  return Object.freeze({ type: "PRESERVE" });
}

function parseExplicitGoalChange(rawTurn) {
  const value = String(rawTurn || "").trim();
  if (/^change the goal to\s*$/iu.test(value)) {
    fail("explicit goal change requires replacement objective bytes");
  }
  const prefix = /^change the goal to\s+/iu.exec(value);
  if (!prefix) return null;

  let replacementObjective = value.slice(prefix[0].length).trim();
  let advance = false;
  const trimmedGo = replacementObjective.trimEnd();
  if (trimmedGo.length >= 6 && trimmedGo.slice(-2).toLowerCase() === "go") {
    const beforeGo = trimmedGo.slice(0, -2);
    if (/\s$/u.test(beforeGo)) {
      const beforeGoTrimmed = beforeGo.trimEnd();
      if (beforeGoTrimmed.length >= 3 && beforeGoTrimmed.slice(-3).toLowerCase() === "and") {
        const beforeAnd = beforeGoTrimmed.slice(0, -3);
        if (beforeAnd.length > 0 && /[\s,]$/u.test(beforeAnd)) {
          const withoutComma = beforeAnd.trimEnd().replace(/,$/u, "").trimEnd();
          if (withoutComma.length > 0) {
            replacementObjective = withoutComma;
            advance = true;
          }
        }
      }
    }
  }

  replacementObjective = replacementObjective.trim();
  if (!replacementObjective) fail("explicit goal change requires replacement objective bytes");
  return Object.freeze({ replacementObjective, advance });
}

module.exports = {
  parseExplicitGoalChange,
  resolveMissionWrite,
};
