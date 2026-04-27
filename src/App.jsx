import React, { useState, useMemo, useEffect } from "react";
import { Clapperboard, AlertCircle, Sun, Moon, Coffee, Calculator, ChevronDown, Plus, Trash2, Copy, Info } from "lucide-react";

// All crew roles from APA Recommended Terms (eff. 1 Sept 2025), Appendix 1.
// Each role has the document's published BHR + OT rates, which are based on the role's MAX BDR
// and use APA's rounding convention (round BHR first, then multiply, then round to nearest £).
// When a user picks a non-max BDR, we recompute rates the same way (BHR rounded, ×coef, rounded).
const ROLES = [
  { name: "1st Assistant Director", min: null, max: 785, otGrade: "III", otCoef: 1.0, bhrAtMax: 79, otAtMax: 79, dblAtMax: 157, tripleAtMax: 236 },
  { name: "2nd Assistant Director", min: 345, max: 435, otGrade: "I", otCoef: 1.5, bhrAtMax: 44, otAtMax: 65, dblAtMax: 87, tripleAtMax: 131 },
  { name: "3rd Assistant Director", min: 299, max: 326, otGrade: "I", otCoef: 1.5, bhrAtMax: 33, otAtMax: 49, dblAtMax: 65, tripleAtMax: 98 },
  { name: "Script Supervisor", min: 449, max: 558, otGrade: "II", otCoef: 1.25, bhrAtMax: 56, otAtMax: 70, dblAtMax: 112, tripleAtMax: 167 },
  { name: "Location Manager", min: 489, max: 580, otGrade: "II", otCoef: 1.25, bhrAtMax: 58, otAtMax: 73, dblAtMax: 116, tripleAtMax: 174 },
  { name: "Director of Photography", min: 908, max: 1516, otGrade: "III", otCoef: 1.0, bhrAtMax: 152, otAtMax: 152, dblAtMax: 303, tripleAtMax: 455 },
  { name: "Camera Operator", min: 514, max: 637, otGrade: "II", otCoef: 1.25, bhrAtMax: 64, otAtMax: 80, dblAtMax: 127, tripleAtMax: 191 },
  { name: "Focus Puller (1st AC)", min: 448, max: 558, otGrade: "II", otCoef: 1.25, bhrAtMax: 56, otAtMax: 70, dblAtMax: 112, tripleAtMax: 167 },
  { name: "Clapper Loader (2nd AC)", min: 345, max: 435, otGrade: "I", otCoef: 1.5, bhrAtMax: 44, otAtMax: 65, dblAtMax: 87, tripleAtMax: 131 },
  { name: "DIT", min: null, max: 512, otGrade: "II", otCoef: 1.25, bhrAtMax: 51, otAtMax: 64, dblAtMax: 102, tripleAtMax: 154 },
  { name: "Key Grip / NVQ3 Grip", min: null, max: 558, otGrade: "II", otCoef: 1.25, bhrAtMax: 56, otAtMax: 70, dblAtMax: 112, tripleAtMax: 167 },
  { name: "Non-Key Grip", min: null, max: 511, otGrade: "II", otCoef: 1.25, bhrAtMax: 51, otAtMax: 64, dblAtMax: 102, tripleAtMax: 153 },
  { name: "Senior Video Operator", min: null, max: 503, otGrade: "II", otCoef: 1.25, bhrAtMax: 50, otAtMax: 63, dblAtMax: 101, tripleAtMax: 151 },
  { name: "Video Operator", min: 324, max: 391, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 59, dblAtMax: 78, tripleAtMax: 117 },
  { name: "Gaffer", min: null, max: 568, otGrade: "II", otCoef: 1.25, bhrAtMax: 57, otAtMax: 71, dblAtMax: 114, tripleAtMax: 170 },
  { name: "Lighting Technician (Spark)", min: null, max: 444, otGrade: "I", otCoef: 1.5, bhrAtMax: 44, otAtMax: 67, dblAtMax: 89, tripleAtMax: 133 },
  { name: "Advanced Rigger", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Basic Rigger", min: 326, max: 345, otGrade: "I", otCoef: 1.5, bhrAtMax: 35, otAtMax: 52, dblAtMax: 69, tripleAtMax: 104 },
  { name: "Programmable Lighting Desk Op.", min: 378, max: 512, otGrade: "II", otCoef: 1.25, bhrAtMax: 51, otAtMax: 64, dblAtMax: 102, tripleAtMax: 154 },
  { name: "SFX Supervisor", min: 935, max: 1516, otGrade: "III", otCoef: 1.0, bhrAtMax: 152, otAtMax: 152, dblAtMax: 303, tripleAtMax: 455 },
  { name: "Senior SFX Technician", min: 525, max: 649, otGrade: "II", otCoef: 1.25, bhrAtMax: 65, otAtMax: 81, dblAtMax: 130, tripleAtMax: 195 },
  { name: "SFX Technician", min: 418, max: 519, otGrade: "II", otCoef: 1.25, bhrAtMax: 52, otAtMax: 65, dblAtMax: 104, tripleAtMax: 156 },
  { name: "SFX Assistant", min: 346, max: 435, otGrade: "I", otCoef: 1.5, bhrAtMax: 44, otAtMax: 65, dblAtMax: 87, tripleAtMax: 131 },
  { name: "Model Animator", min: 611, max: 796, otGrade: "III", otCoef: 1.0, bhrAtMax: 80, otAtMax: 80, dblAtMax: 159, tripleAtMax: 239 },
  { name: "Model Animator Assistant", min: 449, max: 558, otGrade: "II", otCoef: 1.25, bhrAtMax: 56, otAtMax: 70, dblAtMax: 112, tripleAtMax: 167 },
  { name: "Art Director", min: 655, max: 852, otGrade: "III", otCoef: 1.0, bhrAtMax: 85, otAtMax: 85, dblAtMax: 170, tripleAtMax: 256 },
  { name: "Assistant Art Director", min: 479, max: 568, otGrade: "II", otCoef: 1.25, bhrAtMax: 57, otAtMax: 71, dblAtMax: 114, tripleAtMax: 170 },
  { name: "Stylist", min: 504, max: 628, otGrade: "II", otCoef: 1.25, bhrAtMax: 63, otAtMax: 79, dblAtMax: 126, tripleAtMax: 188 },
  { name: "Props Buyer", min: 479, max: 568, otGrade: "II", otCoef: 1.25, bhrAtMax: 57, otAtMax: 71, dblAtMax: 114, tripleAtMax: 170 },
  { name: "Master Props", min: 402, max: 506, otGrade: "II", otCoef: 1.25, bhrAtMax: 51, otAtMax: 63, dblAtMax: 101, tripleAtMax: 152 },
  { name: "Props", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Props Assistant", min: 264, max: 310, otGrade: "I", otCoef: 1.5, bhrAtMax: 31, otAtMax: 47, dblAtMax: 62, tripleAtMax: 93 },
  { name: "Construction Manager", min: 427, max: 532, otGrade: "II", otCoef: 1.25, bhrAtMax: 53, otAtMax: 67, dblAtMax: 106, tripleAtMax: 160 },
  { name: "Master Painter", min: 395, max: 497, otGrade: "II", otCoef: 1.25, bhrAtMax: 50, otAtMax: 62, dblAtMax: 99, tripleAtMax: 149 },
  { name: "Painter", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Master Carpenter", min: 395, max: 497, otGrade: "II", otCoef: 1.25, bhrAtMax: 50, otAtMax: 62, dblAtMax: 99, tripleAtMax: 149 },
  { name: "Carpenter", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Master Plasterer", min: 395, max: 497, otGrade: "II", otCoef: 1.25, bhrAtMax: 50, otAtMax: 62, dblAtMax: 99, tripleAtMax: 149 },
  { name: "Plasterer", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Scenic Artist", min: 537, max: 714, otGrade: "III", otCoef: 1.0, bhrAtMax: 71, otAtMax: 71, dblAtMax: 143, tripleAtMax: 214 },
  { name: "Standby Construction", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Home Economist", min: 525, max: 649, otGrade: "II", otCoef: 1.25, bhrAtMax: 65, otAtMax: 81, dblAtMax: 130, tripleAtMax: 195 },
  { name: "Stage Hand", min: 307, max: 359, otGrade: "I", otCoef: 1.5, bhrAtMax: 36, otAtMax: 54, dblAtMax: 72, tripleAtMax: 108 },
  { name: "Labourer", min: 249, max: 299, otGrade: "I", otCoef: 1.5, bhrAtMax: 30, otAtMax: 45, dblAtMax: 60, tripleAtMax: 90 },
  { name: "Driver", min: 249, max: 299, otGrade: "I", otCoef: 1.5, bhrAtMax: 30, otAtMax: 45, dblAtMax: 60, tripleAtMax: 90 },
  { name: "Sound Mixer", min: 525, max: 649, otGrade: "II", otCoef: 1.25, bhrAtMax: 65, otAtMax: 81, dblAtMax: 130, tripleAtMax: 195 },
  { name: "Boom Operator", min: 419, max: 519, otGrade: "II", otCoef: 1.25, bhrAtMax: 52, otAtMax: 65, dblAtMax: 104, tripleAtMax: 156 },
  { name: "Sound Maintenance", min: 346, max: 423, otGrade: "I", otCoef: 1.5, bhrAtMax: 42, otAtMax: 63, dblAtMax: 85, tripleAtMax: 127 },
  { name: "Sound Assistant", min: 324, max: 391, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 59, dblAtMax: 78, tripleAtMax: 117 },
  { name: "Costume Designer", min: 546, max: 674, otGrade: "II", otCoef: 1.25, bhrAtMax: 67, otAtMax: 84, dblAtMax: 135, tripleAtMax: 202 },
  { name: "Wardrobe Buyer", min: 546, max: 674, otGrade: "II", otCoef: 1.25, bhrAtMax: 67, otAtMax: 84, dblAtMax: 135, tripleAtMax: 202 },
  { name: "Wardrobe", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Chief Make Up Artist", min: 525, max: 649, otGrade: "II", otCoef: 1.25, bhrAtMax: 65, otAtMax: 81, dblAtMax: 130, tripleAtMax: 195 },
  { name: "Make Up", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Chief Hair Designer", min: 525, max: 649, otGrade: "II", otCoef: 1.25, bhrAtMax: 65, otAtMax: 81, dblAtMax: 130, tripleAtMax: 195 },
  { name: "Hairdresser", min: 331, max: 386, otGrade: "I", otCoef: 1.5, bhrAtMax: 39, otAtMax: 58, dblAtMax: 77, tripleAtMax: 116 },
  { name: "Covid Supervisor", min: null, max: 435, otGrade: "I", otCoef: 1.5, bhrAtMax: 44, otAtMax: 65, dblAtMax: 87, tripleAtMax: 131 },
];

const MEAL_PENALTY = 7.5;
const FIRST_BREAK_DELAY_PENALTY = 10;

const toMinutes = (hhmm) => {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const fmtTime = (mins) => {
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};
const fmtCurrency = (n) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);
const uid = () => Math.random().toString(36).slice(2, 10);

// Compute role rates following APA's rounding convention.
// If user is on max BDR, we use the document's published rates exactly.
// Otherwise, we round BHR to nearest £ first, then multiply by coefficient & round again.
function getRates(role, bdr) {
  // Use the document's published rates if user is at max BDR (matches Appendix 1 exactly)
  if (Number(bdr) === role.max) {
    return {
      bhr: role.bhrAtMax,
      ot: role.otAtMax,
      dbl: role.dblAtMax,
      triple: role.tripleAtMax,
    };
  }
  // For other BDRs, follow APA's rounding logic
  const bhrExact = bdr / 10;
  const bhr = Math.round(bhrExact); // nearest £
  const ot = Math.round(bhr * role.otCoef); // nearest £
  const dbl = Math.round(bhr * 2);
  const triple = Math.round(bhr * 3);
  return { bhr, ot, dbl, triple };
}

function calculate({
  role,
  bdr,
  dayMode, // 'basic' | 'continuous'
  callTimeStr,
  wrapTimeStr,
  dayOfWeek,
  firstBreakGiven,
  firstBreakStartStr,
  firstBreakEndStr,
  secondBreakGiven,
  mealProvided,
}) {
  const { bhr, ot: otRate, dbl: dblHr, triple: tripleHr } = getRates(role, bdr);

  const result = { items: [], notes: [], warnings: [], summary: {}, total: 0 };

  let callMin = toMinutes(callTimeStr);
  let wrapMin = toMinutes(wrapTimeStr);
  if (callMin == null || wrapMin == null) {
    result.warnings.push("Please enter both call time and wrap time.");
    return result;
  }
  if (wrapMin <= callMin) wrapMin += 1440;

  const totalSpan = wrapMin - callMin;
  const totalSpanH = totalSpan / 60;

  const isNight = callMin < 5 * 60 || callMin >= 17 * 60;
  const isEarly = !isNight && callMin >= 5 * 60 && callMin < 7 * 60;
  const isLate = !isNight && callMin >= 11 * 60 && callMin < 17 * 60;
  let dayLabel = isNight
    ? "Night Shoot"
    : isEarly
    ? "Early Call"
    : isLate
    ? "Late Call"
    : "Standard Call";

  // Continuous Working Day overrides label
  if (dayMode === "continuous" && !isNight) {
    dayLabel += " · Continuous";
  }

  // ===== BREAK ANALYSIS =====
  let dayBecomesContinuous = dayMode === "continuous";
  let firstBreakDelayedPenalty = false;
  let firstBreakDelayMins = 0;
  let secondBreakMissedComp = 0;
  let secondBreakDue = false; // is the second break actually due based on timing?

  let firstBreakStart = toMinutes(firstBreakStartStr);
  let firstBreakEnd = toMinutes(firstBreakEndStr);

  if (firstBreakGiven && firstBreakStart != null && firstBreakEnd != null) {
    if (firstBreakEnd < firstBreakStart) firstBreakEnd += 1440;
    if (firstBreakStart < callMin) firstBreakStart += 1440;
    const delay = firstBreakStart - callMin - 5.5 * 60;
    if (delay > 0) {
      firstBreakDelayedPenalty = true;
      firstBreakDelayMins = delay;
    }

    // Second break is "due" 5.5 hours after first break ENDED.
    // If wrap is at or before that time, the second break wasn't owed yet.
    const secondBreakDeadline = firstBreakEnd + 5.5 * 60;
    if (wrapMin > secondBreakDeadline) {
      secondBreakDue = true;
    }
  } else if (!firstBreakGiven && dayMode === "basic") {
    // First break missed → if 6.5 hrs elapsed, day reclassifies as Continuous (per APA 6.2)
    if (totalSpan >= 6.5 * 60) {
      dayBecomesContinuous = true;
      result.notes.push(
        "First break missed and 6.5 hrs elapsed → day reclassified as Continuous Working Day (no late-lunch penalty payable per APA)."
      );
    }
  }

  // For continuous working days, the second break entitlement is different:
  // 30 min break after 9 hrs from call, plus another 30 min after 12.5 hrs from call.
  // The user's "second break" toggle here represents the FIRST 30-min break (after 9 hrs).
  if (dayBecomesContinuous) {
    // Continuous day: break is due 9 hrs from call
    const continuousBreakDue = totalSpan >= 9 * 60;
    if (continuousBreakDue && !secondBreakGiven) {
      secondBreakMissedComp = bhr * 0.5;
    }
  } else {
    // Basic day: only owe second break comp if it was actually due
    if (firstBreakGiven && secondBreakDue && !secondBreakGiven) {
      secondBreakMissedComp = bhr * 0.5;
    }
  }

  // ===== NIGHT SHOOT =====
  if (isNight) {
    const billedMins = Math.max(totalSpan, 10 * 60);
    const billedHrs = billedMins / 60;
    const charge = billedHrs * dblHr;
    result.items.push({
      label: `Night shoot — ${billedHrs.toFixed(2)} hrs @ 2× BHR (${fmtCurrency(dblHr)}/hr)`,
      amount: charge,
      detail: `Includes 1 hour unpaid lunch. Min 10 hrs applies.`,
    });
    if (dayOfWeek === "saturday" || dayOfWeek === "sunday") {
      result.notes.push(
        `Night shoot on ${dayOfWeek === "saturday" ? "Saturday" : "Sunday"}: rate stays at 2× BHR — no "double-double".`
      );
    }
  } else {
    // ===== DAY SHOOT (Basic or Continuous) =====
    let bdrClockStart = callMin;
    let earlyOTHours = 0;
    if (isEarly) {
      earlyOTHours = (7 * 60 - callMin) / 60;
    } else if (isLate) {
      bdrClockStart = 11 * 60;
    }

    const dayLengthHrs = dayBecomesContinuous ? 9 : 11;
    const otStartFromCall = dayLengthHrs * 60;
    const otStartAbsolute = bdrClockStart + otStartFromCall;

    let bdrMultiplier = 1;
    let dayBdrLabel = dayBecomesContinuous
      ? "Basic Daily Rate (Continuous, 9 hrs)"
      : "Basic Daily Rate (Basic Working Day, 10+1 hrs)";
    if (dayOfWeek === "saturday") {
      bdrMultiplier = 1.5;
      dayBdrLabel = `${dayBdrLabel} × 1.5 (Saturday)`;
    } else if (dayOfWeek === "sunday" || dayOfWeek === "bank-holiday") {
      bdrMultiplier = 2;
      dayBdrLabel = `${dayBdrLabel} × 2 (${dayOfWeek === "sunday" ? "Sunday" : "Bank Holiday"})`;
    }

    const dayBdr = bdr * bdrMultiplier;
    result.items.push({
      label: dayBdrLabel,
      amount: dayBdr,
      detail: dayBecomesContinuous
        ? `OT applies after 9 hrs from call.`
        : `Billed from ${fmtTime(bdrClockStart)} (clock). OT applies after 11 hrs.`,
    });

    if (isEarly && earlyOTHours > 0) {
      const earlyChargePerHr =
        dayOfWeek === "sunday" || dayOfWeek === "bank-holiday"
          ? dblHr
          : dayOfWeek === "saturday"
          ? Math.round(bhr * 1.5)
          : otRate;
      const earlyOTHoursRounded = Math.ceil(earlyOTHours * 2) / 2;
      result.items.push({
        label: `Early call OT — ${earlyOTHoursRounded} hr(s) @ ${fmtCurrency(earlyChargePerHr)}/hr`,
        amount: earlyOTHoursRounded * earlyChargePerHr,
        detail: `Hours worked between ${fmtTime(callMin)} and 07:00.`,
      });
    }

    if (wrapMin > otStartAbsolute) {
      const midnightAbsolute = 1440;
      const preMidnightOTMins = Math.max(0, Math.min(wrapMin, midnightAbsolute) - otStartAbsolute);
      const postMidnightOTMins = Math.max(0, wrapMin - Math.max(otStartAbsolute, midnightAbsolute));
      const roundUp30 = (mins) => Math.ceil(mins / 30) * 30;

      if (preMidnightOTMins > 0) {
        const otHrs = roundUp30(preMidnightOTMins) / 60;
        let otHrRate = otRate;
        let otLabel = `Standard OT (Grade ${role.otGrade}, ${role.otCoef}× BHR)`;
        if (dayOfWeek === "saturday") {
          otHrRate = Math.round(bhr * 1.5);
          otLabel = "Saturday OT (1.5× BHR)";
        } else if (dayOfWeek === "sunday" || dayOfWeek === "bank-holiday") {
          otHrRate = dblHr;
          otLabel = "Sunday/BH OT (2× BHR)";
        }
        result.items.push({
          label: `${otLabel} — ${otHrs} hr(s) @ ${fmtCurrency(otHrRate)}/hr`,
          amount: otHrs * otHrRate,
          detail: `OT from ${fmtTime(otStartAbsolute % 1440)} to ${fmtTime(Math.min(wrapMin, midnightAbsolute) % 1440 || 0)}.`,
        });
      }
      if (postMidnightOTMins > 0) {
        const otHrs = roundUp30(postMidnightOTMins) / 60;
        result.items.push({
          label: `Post-midnight OT — ${otHrs} hr(s) @ 3× BHR (${fmtCurrency(tripleHr)}/hr)`,
          amount: otHrs * tripleHr,
          detail: `Triple time from 00:00 until wrap.`,
        });
      }
    }
  }

  // ===== PENALTIES & COMPS =====
  if (firstBreakDelayedPenalty && !dayBecomesContinuous) {
    result.items.push({
      label: `First break delay penalty`,
      amount: FIRST_BREAK_DELAY_PENALTY,
      detail: `First break started ~${Math.round(firstBreakDelayMins)} min after the 5.5 hr deadline.`,
    });
  }
  if (!mealProvided && !isNight) {
    result.items.push({
      label: `Meal allowance (no meal provided)`,
      amount: MEAL_PENALTY,
      detail: `£7.50 paid in lieu of provided meal.`,
    });
  }
  if (secondBreakMissedComp > 0) {
    result.items.push({
      label: `Second break missed — 30 min @ BHR`,
      amount: secondBreakMissedComp,
      detail: dayBecomesContinuous
        ? `Compensation for missed 30-min break (due 9 hrs from call).`
        : `Compensation for missed 30-min second break (was due 5.5 hrs after 1st break ended).`,
    });
  } else if (
    !secondBreakGiven &&
    !dayBecomesContinuous &&
    firstBreakGiven &&
    !secondBreakDue
  ) {
    // Inform user that no penalty applies because break wasn't due
    result.notes.push(
      "Second break wasn't due — wrap occurred within 5.5 hours of the first break ending. No penalty applies."
    );
  }

  result.total = result.items.reduce((s, it) => s + it.amount, 0);
  result.summary.dayLabel = dayLabel;
  result.summary.totalSpanH = totalSpanH;
  result.summary.bhr = bhr;
  result.summary.otRate = otRate;
  result.summary.becameContinuous = dayBecomesContinuous && dayMode === "basic";
  return result;
}

const newDay = (overrides = {}) => ({
  id: uid(),
  dayMode: "basic", // 'basic' | 'continuous'
  callTime: "08:00",
  wrapTime: "21:00",
  dayOfWeek: "weekday",
  firstBreakGiven: true,
  firstBreakStart: "13:00",
  firstBreakEnd: "14:00",
  secondBreakGiven: true,
  mealProvided: true,
  collapsed: false,
  ...overrides,
});

function DayCard({ day, index, onChange, onRemove, onDuplicate, canRemove, result }) {
  const update = (patch) => onChange({ ...day, ...patch });

  const dayKindLabel = {
    weekday: "Mon–Fri",
    saturday: "Saturday",
    sunday: "Sunday",
    "bank-holiday": "Bank Hol.",
  };

  return (
    <div className="border border-stone-800 bg-stone-900/30">
      {/* Day header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800 bg-stone-900/60">
        <button
          onClick={() => update({ collapsed: !day.collapsed })}
          className="flex items-baseline gap-3 text-left flex-1 group min-w-0"
        >
          <span className="display text-2xl font-black text-amber-200 flex-shrink-0">
            Day {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[10px] tracking-[0.2em] uppercase text-stone-500 group-hover:text-stone-300 truncate">
            {dayKindLabel[day.dayOfWeek]} · {day.callTime}–{day.wrapTime}
            {day.dayMode === "continuous" ? " · cont." : ""}
          </span>
        </button>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="display text-xl num text-amber-200/90">
            {fmtCurrency(result.total)}
          </span>
          <button onClick={onDuplicate} title="Duplicate day" className="text-stone-500 hover:text-amber-300 p-1">
            <Copy className="w-4 h-4" />
          </button>
          {canRemove && (
            <button onClick={onRemove} title="Remove day" className="text-stone-500 hover:text-rose-400 p-1">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform ${day.collapsed ? "" : "rotate-180"}`} />
        </div>
      </div>

      {!day.collapsed && (
        <div className="p-4 space-y-5">
          {/* Day type: Basic or Continuous */}
          <div>
            <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 block">
              Day type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => update({ dayMode: "basic" })}
                className={`text-xs py-2 border transition-all ${
                  day.dayMode === "basic"
                    ? "border-amber-400 bg-amber-400/10 text-amber-200"
                    : "border-stone-800 text-stone-400 hover:border-stone-600"
                }`}
              >
                Basic Working Day
                <div className="text-[9px] opacity-60 mt-0.5">10 hrs + 1 hr lunch</div>
              </button>
              <button
                onClick={() => update({ dayMode: "continuous" })}
                className={`text-xs py-2 border transition-all ${
                  day.dayMode === "continuous"
                    ? "border-amber-400 bg-amber-400/10 text-amber-200"
                    : "border-stone-800 text-stone-400 hover:border-stone-600"
                }`}
              >
                Continuous Working Day
                <div className="text-[9px] opacity-60 mt-0.5">9 hrs · OT after 9</div>
              </button>
            </div>
          </div>

          {/* Day of week */}
          <div>
            <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 block">
              Day of week
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { v: "weekday", l: "Mon–Fri" },
                { v: "saturday", l: "Sat" },
                { v: "sunday", l: "Sun" },
                { v: "bank-holiday", l: "Bank H." },
              ].map((opt) => (
                <button
                  key={opt.v}
                  onClick={() => update({ dayOfWeek: opt.v })}
                  className={`text-xs py-2 border transition-all ${
                    day.dayOfWeek === opt.v
                      ? "border-amber-400 bg-amber-400/10 text-amber-200"
                      : "border-stone-800 text-stone-400 hover:border-stone-600"
                  }`}
                >
                  {opt.l}
                </button>
              ))}
            </div>
          </div>

          {/* Call & wrap */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 flex items-center gap-2">
                <Sun className="w-3 h-3" /> Call
              </label>
              <input
                type="time"
                value={day.callTime}
                onChange={(e) => update({ callTime: e.target.value })}
                className="bg-stone-950 border border-stone-800 text-xl num py-2 px-3 w-full focus:border-amber-400 outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 flex items-center gap-2">
                <Moon className="w-3 h-3" /> Wrap
              </label>
              <input
                type="time"
                value={day.wrapTime}
                onChange={(e) => update({ wrapTime: e.target.value })}
                className="bg-stone-950 border border-stone-800 text-xl num py-2 px-3 w-full focus:border-amber-400 outline-none"
              />
            </div>
          </div>

          {/* First break */}
          <div className="border-l-2 border-stone-800 pl-3">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 flex items-center gap-2">
                <Coffee className="w-3 h-3" /> 1st break
                {day.dayMode === "continuous" && (
                  <span className="text-[9px] text-stone-600 normal-case tracking-normal">(after 9 hrs)</span>
                )}
              </label>
              <div className="flex gap-1">
                <button
                  onClick={() => update({ firstBreakGiven: true })}
                  className={`text-[10px] tracking-wider uppercase px-2 py-1 border ${
                    day.firstBreakGiven
                      ? "border-amber-400 bg-amber-400/10 text-amber-200"
                      : "border-stone-800 text-stone-500"
                  }`}
                >
                  Given
                </button>
                <button
                  onClick={() => update({ firstBreakGiven: false })}
                  className={`text-[10px] tracking-wider uppercase px-2 py-1 border ${
                    !day.firstBreakGiven
                      ? "border-rose-400 bg-rose-400/10 text-rose-200"
                      : "border-stone-800 text-stone-500"
                  }`}
                >
                  Missed
                </button>
              </div>
            </div>
            {day.firstBreakGiven && (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={day.firstBreakStart}
                  onChange={(e) => update({ firstBreakStart: e.target.value })}
                  className="bg-stone-950 border border-stone-800 num text-sm py-2 px-3 focus:border-amber-400 outline-none"
                />
                <input
                  type="time"
                  value={day.firstBreakEnd}
                  onChange={(e) => update({ firstBreakEnd: e.target.value })}
                  className="bg-stone-950 border border-stone-800 num text-sm py-2 px-3 focus:border-amber-400 outline-none"
                />
              </div>
            )}
            <label className="flex items-center gap-2 mt-2 text-xs text-stone-400 cursor-pointer">
              <input
                type="checkbox"
                checked={day.mealProvided}
                onChange={(e) => update({ mealProvided: e.target.checked })}
                className="accent-amber-400"
              />
              Meal provided
            </label>
          </div>

          {/* Second break — only shown if actually due */}
          {(() => {
            // Determine if 2nd break is due based on day type and break times
            let isDue = false;
            const callMin = toMinutes(day.callTime);
            let wrapMin = toMinutes(day.wrapTime);
            if (callMin != null && wrapMin != null) {
              if (wrapMin <= callMin) wrapMin += 1440;
              if (day.dayMode === "continuous") {
                // Continuous: 2nd break (the "additional" break) is due 12.5 hrs from call
                isDue = wrapMin - callMin > 12.5 * 60;
              } else if (day.firstBreakGiven) {
                // Basic: due 5.5 hrs after 1st break ended
                let fbEnd = toMinutes(day.firstBreakEnd);
                if (fbEnd != null) {
                  if (fbEnd < callMin) fbEnd += 1440;
                  isDue = wrapMin > fbEnd + 5.5 * 60;
                }
              }
              // If first break was missed, day reclassifies as continuous (handled in calc)
              // and we treat the 12.5 hr threshold the same way
              if (!day.firstBreakGiven && day.dayMode === "basic") {
                isDue = wrapMin - callMin > 12.5 * 60;
              }
            }

            if (!isDue) return null;

            return (
              <div className="border-l-2 border-stone-800 pl-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 flex items-center gap-2">
                    <Coffee className="w-3 h-3" /> 2nd break
                    <span className="text-[9px] text-stone-600 normal-case tracking-normal">
                      {day.dayMode === "continuous" || !day.firstBreakGiven
                        ? "(due after 12.5 hrs)"
                        : "(due 5.5 hrs after 1st)"}
                    </span>
                  </label>
                  <div className="flex gap-1">
                    <button
                      onClick={() => update({ secondBreakGiven: true })}
                      className={`text-[10px] tracking-wider uppercase px-2 py-1 border ${
                        day.secondBreakGiven
                          ? "border-amber-400 bg-amber-400/10 text-amber-200"
                          : "border-stone-800 text-stone-500"
                      }`}
                    >
                      Given
                    </button>
                    <button
                      onClick={() => update({ secondBreakGiven: false })}
                      className={`text-[10px] tracking-wider uppercase px-2 py-1 border ${
                        !day.secondBreakGiven
                          ? "border-rose-400 bg-rose-400/10 text-rose-200"
                          : "border-stone-800 text-stone-500"
                      }`}
                    >
                      Missed
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Per-day breakdown */}
          <div className="border-t border-stone-800 pt-3 mt-2">
            {result.warnings.length > 0 && (
              <div className="bg-rose-950/40 border border-rose-900/50 px-3 py-2 mb-2">
                {result.warnings.map((w, i) => (
                  <div key={i} className="flex gap-2 text-[11px] text-rose-200">
                    <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
            {result.notes.length > 0 && (
              <div className="bg-stone-900/60 border border-stone-800 px-3 py-2 mb-2">
                {result.notes.map((n, i) => (
                  <div key={i} className="flex gap-2 text-[11px] text-stone-400 italic">
                    <Info className="w-3 h-3 flex-shrink-0 mt-0.5 not-italic" />
                    <span>{n}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-0">
              {result.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between py-2 border-b border-stone-900 last:border-b-0"
                >
                  <div className="flex-1 pr-3">
                    <p className="text-[12px] text-stone-300">{item.label}</p>
                    {item.detail && <p className="text-[10px] text-stone-500 mt-0.5">{item.detail}</p>}
                  </div>
                  <div className="num text-sm text-stone-100 whitespace-nowrap">
                    {fmtCurrency(item.amount)}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-amber-400/30">
              <span className="text-[10px] tracking-[0.25em] uppercase text-stone-400">
                {result.summary.dayLabel} · {result.summary.totalSpanH?.toFixed(2)} hr span
              </span>
              <span className="display num text-xl font-bold text-amber-200">
                {fmtCurrency(result.total)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [roleName, setRoleName] = useState("Focus Puller (1st AC)");
  const role = useMemo(() => ROLES.find((r) => r.name === roleName) || ROLES[0], [roleName]);
  const [bdr, setBdr] = useState(role.max);
  const [days, setDays] = useState([newDay()]);

  useEffect(() => {
    setBdr(role.max);
  }, [roleName]);

  const rates = useMemo(() => getRates(role, Number(bdr) || 0), [role, bdr]);

  const dayResults = useMemo(
    () =>
      days.map((d) =>
        calculate({
          role,
          bdr: Number(bdr) || 0,
          dayMode: d.dayMode,
          callTimeStr: d.callTime,
          wrapTimeStr: d.wrapTime,
          dayOfWeek: d.dayOfWeek,
          firstBreakGiven: d.firstBreakGiven,
          firstBreakStartStr: d.firstBreakStart,
          firstBreakEndStr: d.firstBreakEnd,
          secondBreakGiven: d.secondBreakGiven,
          mealProvided: d.mealProvided,
        })
      ),
    [days, role, bdr]
  );

  const jobTotal = useMemo(() => dayResults.reduce((s, r) => s + r.total, 0), [dayResults]);

  const updateDay = (id, newDayObj) => setDays(days.map((d) => (d.id === id ? newDayObj : d)));
  const removeDay = (id) => setDays(days.filter((d) => d.id !== id));
  const addDay = () => setDays([...days, newDay({ collapsed: false })]);
  const duplicateDay = (id) => {
    const idx = days.findIndex((d) => d.id === id);
    const copy = { ...days[idx], id: uid(), collapsed: false };
    setDays([...days.slice(0, idx + 1), copy, ...days.slice(idx + 1)]);
  };
  const collapseAll = () => setDays(days.map((d) => ({ ...d, collapsed: true })));
  const expandAll = () => setDays(days.map((d) => ({ ...d, collapsed: false })));

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100" style={{ fontFamily: "'IBM Plex Mono', ui-monospace, monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,700;6..96,900&family=IBM+Plex+Mono:wght@300;400;500;600&display=swap');
        .display { font-family: 'Bodoni Moda', serif; font-feature-settings: 'liga'; }
        .num { font-variant-numeric: tabular-nums; }
        input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.5); }
        select { -webkit-appearance: none; -moz-appearance: none; appearance: none; }
        select option { background: #0c0a09; color: #f5f5f4; }
      `}</style>

      <div className="max-w-3xl mx-auto px-5 py-8">
        <header className="border-b border-stone-800 pb-6 mb-8">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-amber-500/80 uppercase mb-2">APA · Crew Day Rate · 2025</p>
              <h1 className="display text-5xl leading-none font-black tracking-tight">
                Job rate<br />
                <span className="italic font-normal text-amber-200/90">calculator</span>
              </h1>
            </div>
            <Clapperboard className="w-8 h-8 text-amber-500/60 hidden sm:block" />
          </div>
          <p className="text-xs text-stone-500 mt-4 leading-relaxed">
            Based on APA Recommended Terms for Engaging Crew on Commercials, eff. 1 Sept 2025.
          </p>
        </header>

        <section className="space-y-6 mb-8">
          {/* Role */}
          <div>
            <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 block">
              Your role on set
            </label>
            <div className="relative">
              <select
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full bg-stone-900 border border-stone-800 text-stone-100 display text-2xl py-3 pl-4 pr-12 focus:border-amber-400 outline-none cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r.name} value={r.name}>{r.name}</option>
                ))}
              </select>
              <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-amber-400/60" />
            </div>
            <div className="flex items-center gap-2 mt-2 text-[10px] tracking-wider uppercase text-stone-500 flex-wrap">
              <span>Grade {role.otGrade}</span>
              <span>·</span>
              <span>BHR {fmtCurrency(rates.bhr)}</span>
              <span>·</span>
              <span>OT {fmtCurrency(rates.ot)}/hr</span>
              <span>·</span>
              <span>2× {fmtCurrency(rates.dbl)}</span>
              <span>·</span>
              <span>3× {fmtCurrency(rates.triple)}</span>
            </div>
          </div>

          {/* BDR */}
          <div>
            <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 block">
              Your agreed basic daily rate
            </label>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="display text-3xl text-amber-200/70">£</span>
              <input
                type="number"
                value={bdr}
                onChange={(e) => setBdr(e.target.value)}
                className="bg-transparent border-b border-stone-700 focus:border-amber-400 outline-none display text-4xl num font-bold w-32 py-1"
              />
              <span className="text-xs text-stone-500">
                APA range: {role.min ? `£${role.min}` : "—"}–£{role.max}
              </span>
            </div>
            <div className="flex gap-2 mt-3">
              {role.min && (
                <button
                  onClick={() => setBdr(role.min)}
                  className="text-[10px] tracking-wider uppercase px-3 py-1 border border-stone-800 hover:border-stone-600 text-stone-400"
                >
                  Min £{role.min}
                </button>
              )}
              <button
                onClick={() => setBdr(role.max)}
                className="text-[10px] tracking-wider uppercase px-3 py-1 border border-stone-800 hover:border-stone-600 text-stone-400"
              >
                Max £{role.max}
              </button>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="display text-2xl font-bold">
              Shoot days <span className="text-stone-500 text-base font-normal">({days.length})</span>
            </h2>
            <div className="flex gap-3 text-[10px] tracking-wider uppercase text-stone-500">
              <button onClick={collapseAll} className="hover:text-stone-300">Collapse all</button>
              <span>·</span>
              <button onClick={expandAll} className="hover:text-stone-300">Expand all</button>
            </div>
          </div>

          <div className="space-y-3">
            {days.map((day, i) => (
              <DayCard
                key={day.id}
                day={day}
                index={i}
                onChange={(d) => updateDay(day.id, d)}
                onRemove={() => removeDay(day.id)}
                onDuplicate={() => duplicateDay(day.id)}
                canRemove={days.length > 1}
                result={dayResults[i]}
              />
            ))}
          </div>

          <button
            onClick={addDay}
            className="mt-4 w-full border border-dashed border-stone-700 hover:border-amber-400 hover:bg-amber-400/5 transition-colors py-4 flex items-center justify-center gap-2 text-stone-400 hover:text-amber-200 text-sm tracking-wider uppercase"
          >
            <Plus className="w-4 h-4" /> Add another day
          </button>
        </section>

        <section className="border-t-2 border-amber-400/40 pt-6 mt-8">
          <div className="flex items-baseline justify-between mb-4 flex-wrap gap-4">
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-amber-500/80 mb-1">Job total</p>
              <p className="text-xs text-stone-500">
                {roleName} · {days.length} day{days.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="display text-6xl num font-black text-amber-200">
              {fmtCurrency(jobTotal)}
            </div>
          </div>

          <div className="border border-stone-800 mt-6">
            {dayResults.map((r, i) => (
              <div
                key={days[i].id}
                className="flex items-baseline justify-between px-4 py-3 border-b border-stone-800 last:border-b-0 hover:bg-stone-900/30"
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="display text-base font-bold text-stone-300 flex-shrink-0">
                    Day {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] tracking-wider uppercase text-stone-500 truncate">
                    {days[i].dayOfWeek === "weekday" ? "Mon–Fri" : days[i].dayOfWeek === "saturday" ? "Sat" : days[i].dayOfWeek === "sunday" ? "Sun" : "Bank H."}
                    {" · "}{days[i].callTime}–{days[i].wrapTime} · {r.summary.dayLabel}
                  </span>
                </div>
                <span className="num text-base text-stone-100 flex-shrink-0">
                  {fmtCurrency(r.total)}
                </span>
              </div>
            ))}
            <div className="flex items-baseline justify-between px-4 py-3 bg-amber-400/5 border-t-2 border-amber-400/40">
              <span className="display text-xl italic text-stone-200">subtotal</span>
              <span className="display text-2xl num font-black text-amber-200">
                {fmtCurrency(jobTotal)}
              </span>
            </div>
          </div>
        </section>

        <footer className="mt-12 pt-6 border-t border-stone-900 text-[10px] text-stone-600 leading-relaxed">
          <p>
            <Calculator className="w-3 h-3 inline mr-1" />
            Calculations follow APA Recommended Terms eff. 1 Sept 2025. Rates use APA's published per-hour figures
            (rounded to nearest £). OT rounded up to nearest 30 min. Triple time after midnight until wrap.
            2nd break only owed if wrap is more than 5.5 hrs after 1st break ended. Note: PMs, PAs, Runners,
            Casting Director, Director and Producer have different rules and aren't included.
            Always confirm against your engagement agreement.
          </p>
          <p className="mt-3 tracking-[0.2em] uppercase text-stone-700">v1.2</p>
        </footer>
      </div>
    </div>
  );
}
