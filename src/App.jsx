import React, { useState, useMemo, useEffect } from "react";
import { Clapperboard, AlertCircle, Sun, Moon, Coffee, Calculator, ChevronDown, Plus, Trash2, Copy } from "lucide-react";

// All crew roles from APA Recommended Terms (eff. 1 Sept 2025), Appendix 1.
const ROLES = [
  { name: "1st Assistant Director", min: null, max: 785, otGrade: "III", otCoef: 1.0 },
  { name: "2nd Assistant Director", min: 345, max: 435, otGrade: "I", otCoef: 1.5 },
  { name: "3rd Assistant Director", min: 299, max: 326, otGrade: "I", otCoef: 1.5 },
  { name: "Script Supervisor", min: 449, max: 558, otGrade: "II", otCoef: 1.25 },
  { name: "Location Manager", min: 489, max: 580, otGrade: "II", otCoef: 1.25 },
  { name: "Director of Photography", min: 908, max: 1516, otGrade: "III", otCoef: 1.0 },
  { name: "Camera Operator", min: 514, max: 637, otGrade: "II", otCoef: 1.25 },
  { name: "Focus Puller (1st AC)", min: 448, max: 558, otGrade: "II", otCoef: 1.25 },
  { name: "Clapper Loader (2nd AC)", min: 345, max: 435, otGrade: "I", otCoef: 1.5 },
  { name: "DIT", min: null, max: 512, otGrade: "II", otCoef: 1.25 },
  { name: "Key Grip / NVQ3 Grip", min: null, max: 558, otGrade: "II", otCoef: 1.25 },
  { name: "Non-Key Grip", min: null, max: 511, otGrade: "II", otCoef: 1.25 },
  { name: "Senior Video Operator", min: null, max: 503, otGrade: "II", otCoef: 1.25 },
  { name: "Video Operator", min: 324, max: 391, otGrade: "I", otCoef: 1.5 },
  { name: "Gaffer", min: null, max: 568, otGrade: "II", otCoef: 1.25 },
  { name: "Lighting Technician (Spark)", min: null, max: 444, otGrade: "I", otCoef: 1.5 },
  { name: "Advanced Rigger", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Basic Rigger", min: 326, max: 345, otGrade: "I", otCoef: 1.5 },
  { name: "Programmable Lighting Desk Op.", min: 378, max: 512, otGrade: "II", otCoef: 1.25 },
  { name: "SFX Supervisor", min: 935, max: 1516, otGrade: "III", otCoef: 1.0 },
  { name: "Senior SFX Technician", min: 525, max: 649, otGrade: "II", otCoef: 1.25 },
  { name: "SFX Technician", min: 418, max: 519, otGrade: "II", otCoef: 1.25 },
  { name: "SFX Assistant", min: 346, max: 435, otGrade: "I", otCoef: 1.5 },
  { name: "Model Animator", min: 611, max: 796, otGrade: "III", otCoef: 1.0 },
  { name: "Model Animator Assistant", min: 449, max: 558, otGrade: "II", otCoef: 1.25 },
  { name: "Art Director", min: 655, max: 852, otGrade: "III", otCoef: 1.0 },
  { name: "Assistant Art Director", min: 479, max: 568, otGrade: "II", otCoef: 1.25 },
  { name: "Stylist", min: 504, max: 628, otGrade: "II", otCoef: 1.25 },
  { name: "Props Buyer", min: 479, max: 568, otGrade: "II", otCoef: 1.25 },
  { name: "Master Props", min: 402, max: 506, otGrade: "II", otCoef: 1.25 },
  { name: "Props", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Props Assistant", min: 264, max: 310, otGrade: "I", otCoef: 1.5 },
  { name: "Construction Manager", min: 427, max: 532, otGrade: "II", otCoef: 1.25 },
  { name: "Master Painter", min: 395, max: 497, otGrade: "II", otCoef: 1.25 },
  { name: "Painter", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Master Carpenter", min: 395, max: 497, otGrade: "II", otCoef: 1.25 },
  { name: "Carpenter", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Master Plasterer", min: 395, max: 497, otGrade: "II", otCoef: 1.25 },
  { name: "Plasterer", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Scenic Artist", min: 537, max: 714, otGrade: "III", otCoef: 1.0 },
  { name: "Standby Construction", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Home Economist", min: 525, max: 649, otGrade: "II", otCoef: 1.25 },
  { name: "Stage Hand", min: 307, max: 359, otGrade: "I", otCoef: 1.5 },
  { name: "Labourer", min: 249, max: 299, otGrade: "I", otCoef: 1.5 },
  { name: "Driver", min: 249, max: 299, otGrade: "I", otCoef: 1.5 },
  { name: "Sound Mixer", min: 525, max: 649, otGrade: "II", otCoef: 1.25 },
  { name: "Boom Operator", min: 419, max: 519, otGrade: "II", otCoef: 1.25 },
  { name: "Sound Maintenance", min: 346, max: 423, otGrade: "I", otCoef: 1.5 },
  { name: "Sound Assistant", min: 324, max: 391, otGrade: "I", otCoef: 1.5 },
  { name: "Costume Designer", min: 546, max: 674, otGrade: "II", otCoef: 1.25 },
  { name: "Wardrobe Buyer", min: 546, max: 674, otGrade: "II", otCoef: 1.25 },
  { name: "Wardrobe", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Chief Make Up Artist", min: 525, max: 649, otGrade: "II", otCoef: 1.25 },
  { name: "Make Up", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Chief Hair Designer", min: 525, max: 649, otGrade: "II", otCoef: 1.25 },
  { name: "Hairdresser", min: 331, max: 386, otGrade: "I", otCoef: 1.5 },
  { name: "Covid Supervisor", min: null, max: 435, otGrade: "I", otCoef: 1.5 },
];

const MEAL_PENALTY = 7.5;
const FIRST_BREAK_DELAY_PENALTY = 10;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_KIND_BY_DOW = { 0: "sunday", 1: "weekday", 2: "weekday", 3: "weekday", 4: "weekday", 5: "weekday", 6: "saturday" };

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

function calculate({
  role,
  bdr,
  callTimeStr,
  wrapTimeStr,
  dayOfWeek,
  firstBreakGiven,
  firstBreakStartStr,
  firstBreakEndStr,
  secondBreakGiven,
  mealProvided,
}) {
  const bhr = bdr / 10;
  const otRate = bhr * role.otCoef;
  const dblHr = bhr * 2;
  const tripleHr = bhr * 3;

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
  const dayLabel = isNight
    ? "Night Shoot"
    : isEarly
    ? "Early Call"
    : isLate
    ? "Late Call"
    : "Standard Call";

  let dayBecomesContinuous = false;
  let firstBreakDelayedPenalty = false;
  let firstBreakDelayMins = 0;
  let secondBreakMissedComp = 0;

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
  } else if (!firstBreakGiven) {
    if (totalSpan >= 6.5 * 60) dayBecomesContinuous = true;
  }

  if (!secondBreakGiven && firstBreakGiven) {
    secondBreakMissedComp = bhr * 0.5;
  }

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
    let bdrClockStart = callMin;
    let earlyOTHours = 0;
    if (isEarly) {
      earlyOTHours = (7 * 60 - callMin) / 60;
    } else if (isLate) {
      bdrClockStart = 11 * 60;
    }

    const otStartFromCall = dayBecomesContinuous ? 9 * 60 : 11 * 60;
    const otStartAbsolute = bdrClockStart + otStartFromCall;

    let bdrMultiplier = 1;
    let dayBdrLabel = "Basic Daily Rate";
    if (dayOfWeek === "saturday") {
      bdrMultiplier = 1.5;
      dayBdrLabel = "Basic Daily Rate × 1.5 (Saturday)";
    } else if (dayOfWeek === "sunday" || dayOfWeek === "bank-holiday") {
      bdrMultiplier = 2;
      dayBdrLabel = `Basic Daily Rate × 2 (${dayOfWeek === "sunday" ? "Sunday" : "Bank Holiday"})`;
    }

    const dayBdr = bdr * bdrMultiplier;
    if (dayBecomesContinuous) {
      result.items.push({
        label: `${dayBdrLabel} — Continuous Working Day (9 hrs)`,
        amount: dayBdr,
        detail: `Day became continuous because first break was missed.`,
      });
      result.warnings.push(
        "First break missed → day reclassified as Continuous Working Day."
      );
    } else {
      result.items.push({
        label: `${dayBdrLabel} — Basic Working Day (10 hrs + 1 hr lunch)`,
        amount: dayBdr,
        detail: `Billed from ${fmtTime(bdrClockStart)} (clock).`,
      });
    }

    if (isEarly && earlyOTHours > 0) {
      const earlyChargePerHr =
        dayOfWeek === "sunday" || dayOfWeek === "bank-holiday"
          ? dblHr
          : dayOfWeek === "saturday"
          ? bhr * 1.5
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
          otHrRate = bhr * 1.5;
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

  if (firstBreakDelayedPenalty) {
    result.items.push({
      label: `First break delay penalty`,
      amount: FIRST_BREAK_DELAY_PENALTY,
      detail: `First break started ~${Math.round(firstBreakDelayMins)} min late.`,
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
      detail: `Compensation for missed 30-min second break.`,
    });
  }

  result.total = result.items.reduce((s, it) => s + it.amount, 0);
  result.summary.dayLabel = dayLabel;
  result.summary.totalSpanH = totalSpanH;
  return result;
}

const newDay = (overrides = {}) => ({
  id: uid(),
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

function DayCard({ day, index, role, bdr, onChange, onRemove, onDuplicate, canRemove, result }) {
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
          className="flex items-baseline gap-3 text-left flex-1 group"
        >
          <span className="display text-2xl font-black text-amber-200">
            Day {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[10px] tracking-[0.2em] uppercase text-stone-500 group-hover:text-stone-300">
            {dayKindLabel[day.dayOfWeek]} · {day.callTime} → {day.wrapTime}
          </span>
        </button>
        <div className="flex items-center gap-3">
          <span className="display text-xl num text-amber-200/90">
            {fmtCurrency(result.total)}
          </span>
          <button
            onClick={onDuplicate}
            title="Duplicate day"
            className="text-stone-500 hover:text-amber-300 p-1"
          >
            <Copy className="w-4 h-4" />
          </button>
          {canRemove && (
            <button
              onClick={onRemove}
              title="Remove day"
              className="text-stone-500 hover:text-rose-400 p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-stone-500 transition-transform ${day.collapsed ? "" : "rotate-180"}`}
          />
        </div>
      </div>

      {!day.collapsed && (
        <div className="p-4 space-y-5">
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

          {/* Second break */}
          <div className="border-l-2 border-stone-800 pl-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 flex items-center gap-2">
                <Coffee className="w-3 h-3" /> 2nd break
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
                  <p key={i} className="text-[11px] text-stone-400 italic">
                    {n}
                  </p>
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
                    {item.detail && (
                      <p className="text-[10px] text-stone-500 mt-0.5">{item.detail}</p>
                    )}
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

  // Reset BDR when role changes
  useEffect(() => {
    setBdr(role.max);
  }, [roleName]);

  // Compute every day's result
  const dayResults = useMemo(
    () =>
      days.map((d) =>
        calculate({
          role,
          bdr: Number(bdr) || 0,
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

  const updateDay = (id, newDayObj) =>
    setDays(days.map((d) => (d.id === id ? newDayObj : d)));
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
        {/* Header */}
        <header className="border-b border-stone-800 pb-6 mb-8">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[10px] tracking-[0.3em] text-amber-500/80 uppercase mb-2">
                APA · Crew Day Rate · 2025
              </p>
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

        {/* Job-level inputs */}
        <section className="space-y-6 mb-8">
          {/* Role dropdown */}
          <div>
            <label className="text-[10px] tracking-[0.25em] uppercase text-stone-500 mb-2 block">
              Your role on set
            </label>
            <div className="relative">
              <select
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full bg-stone-900 border border-stone-800 text-stone-100 display text-2xl py-3 pl-4 pr-12 focus:border-amber-400 outline-none cursor-pointer transition-colors"
              >
                {ROLES.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-amber-400/60" />
            </div>
            <div className="flex items-center gap-2 mt-2 text-[10px] tracking-wider uppercase text-stone-500 flex-wrap">
              <span>OT Grade {role.otGrade}</span>
              <span>·</span>
              <span>{role.otCoef}× BHR</span>
              <span>·</span>
              <span>BHR {fmtCurrency(bdr / 10)}</span>
              <span>·</span>
              <span>OT {fmtCurrency((bdr / 10) * role.otCoef)}/hr</span>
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
                className="bg-transparent border-b border-stone-700 focus:border-amber-400 outline-none display text-4xl num font-bold w-32 py-1 transition-colors"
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

        {/* Days */}
        <section className="mb-8">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="display text-2xl font-bold">
              Shoot days <span className="text-stone-500 text-base font-normal">({days.length})</span>
            </h2>
            <div className="flex gap-3 text-[10px] tracking-wider uppercase text-stone-500">
              <button onClick={collapseAll} className="hover:text-stone-300">
                Collapse all
              </button>
              <span>·</span>
              <button onClick={expandAll} className="hover:text-stone-300">
                Expand all
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {days.map((day, i) => (
              <DayCard
                key={day.id}
                day={day}
                index={i}
                role={role}
                bdr={bdr}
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

        {/* Job total */}
        <section className="border-t-2 border-amber-400/40 pt-6 mt-8">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-amber-500/80 mb-1">
                Job total
              </p>
              <p className="text-xs text-stone-500">
                {roleName} · {days.length} day{days.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="display text-6xl num font-black text-amber-200">
              {fmtCurrency(jobTotal)}
            </div>
          </div>

          {/* Per-day summary table */}
          <div className="border border-stone-800 mt-6">
            {dayResults.map((r, i) => (
              <div
                key={days[i].id}
                className="flex items-baseline justify-between px-4 py-3 border-b border-stone-800 last:border-b-0 hover:bg-stone-900/30"
              >
                <div className="flex items-baseline gap-3">
                  <span className="display text-base font-bold text-stone-300">
                    Day {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] tracking-wider uppercase text-stone-500">
                    {days[i].dayOfWeek === "weekday"
                      ? "Mon–Fri"
                      : days[i].dayOfWeek === "saturday"
                      ? "Sat"
                      : days[i].dayOfWeek === "sunday"
                      ? "Sun"
                      : "Bank H."}{" "}
                    · {days[i].callTime}–{days[i].wrapTime} · {r.summary.dayLabel}
                  </span>
                </div>
                <span className="num text-base text-stone-100">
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
            Calculations follow APA Recommended Terms eff. 1 Sept 2025. OT rounded up to nearest 30 min.
            Triple time after midnight until wrap. Note: PMs, PAs, Runners, Casting Director, Director and Producer have
            different rules and aren't included. Always confirm against your engagement agreement.
          </p>
          <p className="mt-3 tracking-[0.2em] uppercase text-stone-700">v1.0</p>
        </footer>
      </div>
    </div>
  );
}
