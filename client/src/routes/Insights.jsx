import { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Helper: load mood history from localStorage
function loadMoodHistory() {
  try {
    const raw = localStorage.getItem("tuneaura_mood_history");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Helper: last N dates as ISO YYYY-MM-DD
function getLastNDates(n = 7) {
  const days = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

// Helper: time of day bucket
function timeBucket(iso) {
  // iso is like "2025-11-17T12:34:56.000Z" or date string
  const d = new Date(iso);
  const h = d.getHours();
  if (h >= 5 && h < 12) return "Morning";
  if (h >= 12 && h < 18) return "Afternoon";
  return "Night";
}

export default function Insights() {
  const { theme } = useTheme();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(loadMoodHistory());
    // subscribe to storage events (if another tab updates history)
    function onStorage(e) {
      if (e.key === "tuneaura_mood_history") setHistory(loadMoodHistory());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // ---- Derived metrics ----
  const moods = useMemo(
    () => ["Happy", "Sad", "Angry", "Neutral", "Fear", "Surprise", "Disgust"],
    []
  );

  const summary = useMemo(() => {
    const freq = {};
    for (const item of history) {
      freq[item.mood] = (freq[item.mood] || 0) + 1;
    }
    const total = history.length;
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
    const mostCommon = sorted.length ? sorted[0][0] : "N/A";
    return { total, freq, sorted, mostCommon };
  }, [history]);

  // Top 3 moods with percentages
  const top3 = useMemo(() => {
    const arr = summary.sorted.slice(0, 3).map(([m, c]) => ({
      mood: m,
      count: c,
      percent: summary.total ? Math.round((c / summary.total) * 100) : 0,
    }));
    return arr;
  }, [summary]);

  // Bar chart data (mood frequency)
  const barData = useMemo(() => {
    const data = moods.map((m) => summary.freq?.[m] || 0);
    return {
      labels: moods,
      datasets: [
        {
          label: "Occurrences",
          data,
          backgroundColor: "#4F46E5",
        },
      ],
    };
  }, [moods, summary]);

  // Line chart data (last 7 days)
  const last7 = useMemo(() => getLastNDates(7), []);
  const lineData = useMemo(() => {
    const countsByDate = last7.map((d) => history.filter((h) => h.date === d).length);
    return {
      labels: last7,
      datasets: [
        {
          label: "Detections per day",
          data: countsByDate,
          fill: true,
          tension: 0.3,
        },
      ],
    };
  }, [history, last7]);

  // Weekly heatmap: Mon-Sun × Morning/Afternoon/Night counts
  const heatmap = useMemo(() => {
    // Map days to ISO date strings for current week (Mon→Sun)
    const now = new Date();
    // get Monday of current week
    const dayOfWeek = (now.getDay() + 6) % 7; // Monday=0
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d.toISOString().slice(0, 10));
    }

    const buckets = ["Morning", "Afternoon", "Night"];
    const grid = days.map((d) => {
      const dayItems = history.filter((h) => h.date === d);
      const counts = buckets.map((b) => dayItems.filter((x) => timeBucket(x.date + "T00:00:00") && timeBucket(x.date + "T00:00:00"))); // placeholder to keep shape
      // we need to check stored entry's timestamp if present, but many entries have only date. We'll attempt to use item.time or iso if present.
      const bucketCounts = buckets.map((b) =>
        dayItems.filter((it) => {
          // if the item stores a full timestamp in 'ts' or 'createdAt' or 'datetime', try those fields first
          const ts = it.ts || it.datetime || it.timestamp || it.time || it.fullDate || it.iso || null;
          const src = ts || it.date; // fallback to date only (counts as Night bucket to avoid losing)
          const tb = timeBucket(src);
          return tb === b;
        }).length
      );
      return { date: d, counts: bucketCounts };
    });

    return { days, buckets: ["Morning", "Afternoon", "Night"], grid };
  }, [history]);

  // Streak counter: consecutive days up to today with >=1 detection
  const streak = useMemo(() => {
    const setDays = new Set(history.map((h) => h.date));
    // start from today go backwards
    let s = 0;
    const today = new Date();
    for (let i = 0; ; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      if (setDays.has(iso)) s++;
      else break;
    }
    return s;
  }, [history]);

  // Recent table rows (last N)
  const recent = useMemo(() => {
    return history.slice(-100).reverse();
  }, [history]);

  // Utility: human-friendly label for date+time if stored extra fields
  function formatEntryTime(e) {
    // if entry has a 'ts' or 'datetime' field, try to parse it
    const ts = e.ts || e.datetime || e.timestamp || e.time || null;
    if (ts) {
      const d = new Date(ts);
      if (!isNaN(d)) return d.toLocaleString();
    }
    // fallback: show date
    return e.date;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Insights</h1>
          <p className="text-sm text-gray-400">Professional analytics for your mood detections</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-neutral-900 p-3 rounded-lg text-center">
            <div className="text-xs text-gray-400">Total detections</div>
            <div className="text-xl font-bold">{summary.total || 0}</div>
          </div>

          <div className="bg-neutral-900 p-3 rounded-lg text-center">
            <div className="text-xs text-gray-400">Current streak</div>
            <div className="text-xl font-bold">{streak} days</div>
          </div>

          <div className="bg-neutral-900 p-3 rounded-lg text-center">
            <div className="text-xs text-gray-400">Most common</div>
            <div className="text-xl font-bold">{summary.mostCommon}</div>
          </div>
        </div>
      </div>

      {/* top + charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Top 3 moods */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-neutral-900 p-4 rounded-lg">
            <div className="text-sm text-gray-400 mb-2">Top moods</div>
            <div className="space-y-2">
              {top3.length === 0 ? (
                <div className="text-xs text-gray-400">No data yet</div>
              ) : (
                top3.map((t, idx) => (
                  <div key={t.mood} className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{t.mood}</div>
                      <div className="text-xs text-gray-400">{t.count} detections</div>
                    </div>
                    <div className="text-sm font-medium">{t.percent}%</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* heatmap */}
          <div className="bg-neutral-900 p-4 rounded-lg">
            <div className="text-sm text-gray-400 mb-2">Weekly heatmap</div>
            <div className="text-xs text-gray-300 mb-2">Mon → Sun (Morning / Afternoon / Night)</div>

            <div className="grid grid-cols-7 gap-1 text-xs">
              {heatmap.days.map((d, i) => (
                <div key={d} className="p-1 bg-neutral-800 rounded">
                  <div className="text-center text-xs text-gray-300 mb-1">{new Date(d).toLocaleDateString(undefined, { weekday: "short" })}</div>
                  <div className="space-y-1">
                    {heatmap.buckets.map((b, bi) => {
                      const count = heatmap.grid[i].counts[bi] || 0;
                      // color intensity
                      const opacity = Math.min(0.05 + count * 0.12, 0.9);
                      return (
                        <div key={b} className="rounded w-full h-4" style={{ backgroundColor: `rgba(79,70,229,${opacity})` }} title={`${b}: ${count}`} />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts area */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-neutral-900 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-gray-400">Mood frequency</div>
              <div className="text-xs text-gray-400">Distribution across moods</div>
            </div>
            <Bar data={barData} />
          </div>

          <div className="bg-neutral-900 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-gray-400">Last 7 days</div>
              <div className="text-xs text-gray-400">Detections per day</div>
            </div>
            <Line data={lineData} />
          </div>
        </div>
      </div>

      {/* Recent entries table */}
      <div className="bg-neutral-900 p-4 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold">Recent detections</h3>
            <div className="text-xs text-gray-400">Most recent 100 entries</div>
          </div>
          <div className="text-xs text-gray-400">Stored locally</div>
        </div>

        <div className="overflow-auto max-h-72">
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-400 border-b border-neutral-800">
              <tr>
                <th className="p-2 text-left">#</th>
                <th className="p-2 text-left">Date / Time</th>
                <th className="p-2 text-left">Mood</th>
                <th className="p-2 text-left">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-3 text-xs text-gray-400">No detections yet</td>
                </tr>
              ) : (
                recent.map((r, i) => (
                  <tr key={i} className="border-b border-neutral-800">
                    <td className="p-2 text-gray-300">{i + 1}</td>
                    <td className="p-2 text-gray-300">{formatEntryTime(r)}</td>
                    <td className="p-2"><span className="px-2 py-1 rounded text-xs bg-neutral-800">{r.mood}</span></td>
                    <td className="p-2 text-gray-300">{(r.confidence || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
