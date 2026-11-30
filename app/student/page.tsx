
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEmergency } from "../shared/EmergencyContext";
import StatusBadge from "../security/components/StatusBadge";
import PriorityBadge from "../security/components/PriorityBadge";

type LocationMap = Record<string, string[]>;

const campusLocations: LocationMap = {};

function addHostels(gender: string) {
  for (let i = 1; i <= 7; i++) {
    for (const block of ["A", "B", "C"]) {
      const name = `${gender} Hostel ${i} - Block ${block}`;
      campusLocations[name] = Array.from(
        { length: 10 },
        (_, index) => `Floor ${index + 1}`
      );
    }
  }

  for (let i = 10; i <= 12; i++) {
    for (const block of ["A", "B", "C"]) {
      const name = `${gender} Studio ${i} - Block ${block}`;
      campusLocations[name] = Array.from(
        { length: 10 },
        (_, index) => `Floor ${index + 1}`
      );
    }
  }
}

addHostels("Boys");
addHostels("Girls");

for (let i = 1; i <= 57; i++) {
  campusLocations[`Academic Block ${i}`] = Array.from(
    { length: 7 },
    (_, index) => `Floor ${index + 1}`
  );
}

[
  "Auditorium",
  "Indoor Sports",
  "Unipolis",
  "Uni Mall",
  "Robo Park",
  "BH-5 Ground",
  "Amphitheatre",
].forEach((place) => {
  campusLocations[place] = ["Landmark"];
});

const buildingNames = Object.keys(campusLocations).sort((a, b) => {
  const group = (name: string) => {
    if (name.startsWith("Boys")) return 1;
    if (name.startsWith("Girls")) return 2;
    if (name.startsWith("Academic")) return 3;
    return 4;
  };

  return group(a) - group(b) || a.localeCompare(b);
});

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

const validCategories = ["Medical", "Security", "Fire", "General Help"];

function StudentPortalInner({
  initialTab,
  initialCategory,
}: {
  initialTab: "new" | "track";
  initialCategory: string;
}) {
  const { requests, loading, addRequest } = useEmergency();

  const [activeTab, setActiveTab] = useState<"new" | "track">(initialTab);
  const [trackSearch, setTrackSearch] = useState("");

  const [student, setStudent] = useState("");
  const [studentId, setStudentId] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [description, setDescription] = useState("");

  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [area, setArea] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const availableFloors = building
    ? campusLocations[building] || []
    : [];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (submitting) return;

    if (!building || !floor || !area.trim()) {
      alert("Please complete your campus location.");
      return;
    }

    const id = `REQ-${Date.now().toString().slice(-8)}`;

    const priority =
      category === "Medical" ||
      category === "Security" ||
      category === "Fire"
        ? "High"
        : "Medium";

    setSubmitting(true);

    try {
      await addRequest({
        id,
        student: student.trim(),
        type: category,
        location: `${building} · ${floor} · ${area.trim()}`,
        time: new Date().toLocaleString(),
        priority,
        status: "Pending",
        description: `Student ID: ${studentId.trim()}\n\n${description.trim()}`,
        notes: [],
      });

      setRequestId(id);
      setSubmitted(true);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
            ✓
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Request Submitted!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Your simulated emergency request has been recorded.
          </p>

          <div className="my-5 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Your Request ID</p>
            <p className="mt-1 text-xl font-bold text-blue-600">
              {requestId}
            </p>
          </div>

          <p className="mb-5 text-xs leading-5 text-slate-500">
            This is an academic simulation. It does not dispatch
            real emergency assistance.
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setTrackSearch(requestId);
                setActiveTab("track");
              }}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Track Request Status
            </button>

            <Link
              href="/security"
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Security Dashboard
            </Link>

            <button
              onClick={() => {
                setSubmitted(false);
                setStudent("");
                setStudentId("");
                setDescription("");
                setBuilding("");
                setFloor("");
                setArea("");
                setCategory("Medical");
              }}
              className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Campus Safety System
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Help at 2 A.M.
            </h1>

            <p className="mt-1 text-base text-slate-600">
              Campus Emergency Assistance Portal
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              ← Home
            </Link>

            <Link
              href="/security"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Security Dashboard →
            </Link>
          </div>
        </header>

        {/* Portal Tabs */}
        <div className="mb-6 flex gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm sm:inline-flex">
          <button
            type="button"
            onClick={() => setActiveTab("new")}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-initial ${
              activeTab === "new"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            New Assistance Request
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("track")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-initial ${
              activeTab === "track"
                ? "bg-blue-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Track My Requests
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === "track"
                  ? "bg-blue-500 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {requests.length}
            </span>
          </button>
        </div>

        {activeTab === "track" ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  Track My Requests
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Live status and security response notes update automatically.
                </p>
              </div>

              <input
                value={trackSearch}
                onChange={(e) => setTrackSearch(e.target.value)}
                placeholder="Search by ID, name or location..."
                aria-label="Search my requests"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-72"
              />
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Loading requests...
              </p>
            ) : (
              (() => {
                const matched = requests.filter((req) => {
                  const q = trackSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    req.id.toLowerCase().includes(q) ||
                    req.student.toLowerCase().includes(q) ||
                    req.location.toLowerCase().includes(q) ||
                    req.type.toLowerCase().includes(q)
                  );
                });

                if (matched.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
                      <p className="text-sm font-medium text-slate-600">
                        No requests found.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("new")}
                        className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Submit an Assistance Request
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {matched.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-900">
                                {req.id}
                              </span>
                              <span className="text-xs text-slate-500">
                                · {req.time}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-medium text-slate-700">
                              {req.student} — {req.type}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <PriorityBadge priority={req.priority} />
                            <StatusBadge status={req.status} />
                          </div>
                        </div>

                        <p className="mt-3 text-sm text-slate-600">
                          📍 {req.location}
                        </p>

                        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
                          {req.description}
                        </p>

                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Security Response Notes
                          </p>
                          {req.notes.length === 0 ? (
                            <p className="mt-1 text-xs text-slate-500">
                              No response notes yet. Security will update this shortly.
                            </p>
                          ) : (
                            <div className="mt-2 space-y-1.5">
                              {req.notes.map((n, idx) => (
                                <div
                                  key={`${req.id}-note-${idx}`}
                                  className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700"
                                >
                                  {n}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </section>
        ) : (
        /* Request Form */
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Request Emergency Assistance
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Fill in the details and communicate your campus location.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Student Details */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Full Name</label>

                <input
                  required
                  value={student}
                  onChange={(e) => setStudent(e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Student ID</label>

                <input
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter your student ID"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Emergency Category */}
            <div>
              <label className={labelClass}>
                Emergency Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="Medical">Medical Emergency</option>
                <option value="Security">Security Issue</option>
                <option value="Fire">Fire Emergency</option>
                <option value="General Help">General Help</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>
                Describe Your Situation
              </label>

              <textarea
                required
                maxLength={500}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain what happened and what kind of assistance you need..."
                className={`${inputClass} resize-y`}
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {description.length}/500
              </p>
            </div>

            {/* Campus Location */}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
              <div className="mb-4 flex items-start gap-3">
                <span className="mt-0.5 text-lg text-blue-600">
                  ⌖
                </span>

                <div>
                  <h3 className="font-semibold text-slate-900">
                    Campus Location
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Select your building and floor so the response
                    team can identify your location.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>
                    Building / Location
                  </label>

                  <select
                    required
                    value={building}
                    onChange={(e) => {
                      setBuilding(e.target.value);
                      setFloor("");
                      setArea("");
                    }}
                    className={inputClass}
                  >
                    <option value="">
                      Select Building / Location
                    </option>

                    {buildingNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Floor</label>

                  <select
                    required
                    disabled={!building}
                    value={floor}
                    onChange={(e) => {
                      setFloor(e.target.value);
                      setArea("");
                    }}
                    className={inputClass}
                  >
                    <option value="">Select Floor</option>

                    {availableFloors.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Room / Specific Area
                  </label>

                  <input
                    required
                    disabled={!floor}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Room 204, near entrance..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              {submitting ? "Submitting..." : "Submit Emergency Request"}
            </button>

            <p className="text-center text-xs leading-5 text-slate-400">
              Academic simulation only. This form does not contact
              real emergency services or guarantee a response.
            </p>
          </form>
        </section>
        )}

        <footer className="py-5 text-center text-xs text-slate-400">
          Help at 2 A.M. · Campus Emergency Assistance System
        </footer>
      </div>
    </main>
  );
}

function StudentPortalContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "track" ? "track" : "new";
  const paramCategory = searchParams.get("category") || "";
  const initialCategory = validCategories.includes(paramCategory)
    ? paramCategory
    : "Medical";

  return (
    <StudentPortalInner
      key={`${initialTab}-${initialCategory}`}
      initialTab={initialTab}
      initialCategory={initialCategory}
    />
  );
}

export default function StudentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading student portal...
        </main>
      }
    >
      <StudentPortalContent />
    </Suspense>
  );
}
