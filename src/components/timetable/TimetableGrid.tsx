import { DAYS, LUNCH_AFTER_PERIOD, PERIODS } from "@/lib/constants";

export interface TimetableGridSlot {
  id?: string;
  day: number;
  period: number;
  subjectName: string;
  subjectCode?: string | null;
  isLab?: boolean;
  facultyName: string;
  roomName: string;
}

interface TimetableGridProps {
  slots: TimetableGridSlot[];
}

export function TimetableGrid({ slots }: TimetableGridProps) {
  const slotMap = new Map<string, TimetableGridSlot>();
  for (const s of slots) {
    slotMap.set(`${s.day}:${s.period}`, s);
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <th className="px-3 py-3 font-semibold text-zinc-700 dark:text-zinc-300">
              Period
            </th>
            {DAYS.map((day) => (
              <th
                key={day}
                className="px-3 py-3 font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {PERIODS.map((period) => (
            <FragmentRow
              key={period}
              period={period}
              slotMap={slotMap}
              showLunchAfter={period === LUNCH_AFTER_PERIOD}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FragmentRow({
  period,
  slotMap,
  showLunchAfter,
}: {
  period: number;
  slotMap: Map<string, TimetableGridSlot>;
  showLunchAfter: boolean;
}) {
  return (
    <>
      <tr>
        <td className="whitespace-nowrap bg-zinc-50/70 px-3 py-3 font-mono text-xs font-semibold text-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-400">
          P{period}
        </td>
        {DAYS.map((dayName, idx) => {
          const day = idx + 1;
          const slot = slotMap.get(`${day}:${period}`);
          return (
            <td key={dayName} className="p-2 align-top">
              {slot ? (
                <div
                  className={`rounded-lg border p-2 ${
                    slot.isLab
                      ? "border-violet-200 bg-violet-50/70 dark:border-violet-900 dark:bg-violet-950/40"
                      : "border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/60"
                  }`}
                >
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {slot.subjectName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    {slot.facultyName}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {slot.roomName}
                    {slot.isLab ? " · LAB" : ""}
                  </p>
                </div>
              ) : (
                <span className="text-xs text-zinc-300 dark:text-zinc-700">
                  —
                </span>
              )}
            </td>
          );
        })}
      </tr>
      {showLunchAfter ? (
        <tr className="bg-amber-50/70 dark:bg-amber-950/30">
          <td
            colSpan={DAYS.length + 1}
            className="px-3 py-2 text-center text-xs font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300"
          >
            Lunch Break (After Period {LUNCH_AFTER_PERIOD})
          </td>
        </tr>
      ) : null}
    </>
  );
}
