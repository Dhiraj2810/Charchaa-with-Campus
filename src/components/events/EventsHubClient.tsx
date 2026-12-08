"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Calendar, ExternalLink, MapPin, Plus } from "lucide-react";
import {
  createEventAction,
  submitEventLeadRequestAction,
} from "@/lib/actions/events";
import type { CampusEvent, EventLeadRequest } from "@/types/database";
import type { UserRole } from "@/types/roles";

interface EventsHubClientProps {
  role: UserRole;
  isEventLead: boolean;
  events: CampusEvent[];
  myLeadRequest: EventLeadRequest | null;
}

export function EventsHubClient({
  role,
  isEventLead,
  events,
  myLeadRequest,
}: EventsHubClientProps) {
  const [isPending, startTransition] = useTransition();
  const isFaculty = role === "faculty";
  const [activeTab, setActiveTab] = useState<"on_campus" | "off_campus">(
    "on_campus"
  );
  const [showPostForm, setShowPostForm] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Post Event form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"on_campus" | "off_campus">("on_campus");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [link, setLink] = useState("");

  // Become Event Lead form state
  const [clubName, setClubName] = useState("");
  const [clubRole, setClubRole] = useState("");
  const [coordinator, setCoordinator] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const canPost = role === "hod" || isEventLead;

  const visibleEvents = isFaculty
    ? events.filter((e) => e.type === "on_campus")
    : events.filter((e) => e.type === activeTab);

  const handleCreateEvent = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createEventAction({
        title,
        description,
        type,
        date,
        venue,
        link,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.success) {
        setTitle("");
        setDescription("");
        setDate("");
        setVenue("");
        setLink("");
        setShowPostForm(false);
      }
    });
  };

  const handleSubmitLead = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await submitEventLeadRequestAction({
        club_name: clubName,
        role: clubRole,
        coordinator,
        proof_url: proofUrl,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (res.success) {
        setShowLeadForm(false);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Faculty see On-Campus only — no Off-Campus tab */}
        {isFaculty ? (
          <div className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
            On-Campus Events
          </div>
        ) : (
          <div
            role="tablist"
            aria-label="Event category"
            className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "on_campus"}
              onClick={() => setActiveTab("on_campus")}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === "on_campus"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
              }`}
            >
              On-Campus
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "off_campus"}
              onClick={() => setActiveTab("off_campus")}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTab === "off_campus"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
              }`}
            >
              Off-Campus
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {canPost ? (
            <button
              type="button"
              onClick={() => setShowPostForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
            >
              <Plus className="h-4 w-4" />
              Post Event
            </button>
          ) : null}

          {role === "student" && !isEventLead ? (
            myLeadRequest ? (
              <span className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                Event Lead Request: {myLeadRequest.status.toUpperCase()}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowLeadForm((v) => !v)}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                Become Event Lead
              </button>
            )
          ) : null}
        </div>
      </div>

      {feedback ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
          {feedback}
        </div>
      ) : null}

      {/* Post Event Form */}
      {showPostForm && canPost ? (
        <form
          onSubmit={handleCreateEvent}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h3 className="text-base font-semibold">Publish New Event</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-title" className="block text-xs font-medium text-zinc-500">
                Title
              </label>
              <input
                id="ev-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label htmlFor="ev-type" className="block text-xs font-medium text-zinc-500">
                Type
              </label>
              <select
                id="ev-type"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "on_campus" | "off_campus")
                }
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="on_campus">On-Campus</option>
                <option value="off_campus">Off-Campus</option>
              </select>
            </div>
            <div>
              <label htmlFor="ev-date" className="block text-xs font-medium text-zinc-500">
                Date & Time
              </label>
              <input
                id="ev-date"
                type="datetime-local"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label htmlFor="ev-venue" className="block text-xs font-medium text-zinc-500">
                Venue
              </label>
              <input
                id="ev-venue"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ev-link" className="block text-xs font-medium text-zinc-500">
                External Link (optional)
              </label>
              <input
                id="ev-link"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ev-desc" className="block text-xs font-medium text-zinc-500">
                Description
              </label>
              <textarea
                id="ev-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {isPending ? "Publishing..." : "Publish Event"}
          </button>
        </form>
      ) : null}

      {/* Become Event Lead Form */}
      {showLeadForm && role === "student" && !isEventLead ? (
        <form
          onSubmit={handleSubmitLead}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h3 className="text-base font-semibold">
            Become an Event Lead (Requires 2 HOD Approvals)
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-club" className="block text-xs font-medium text-zinc-500">
                Club / Chapter Name
              </label>
              <input
                id="lead-club"
                required
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="CSI NMIET Student Chapter"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label htmlFor="lead-role" className="block text-xs font-medium text-zinc-500">
                Role in Club
              </label>
              <input
                id="lead-role"
                required
                value={clubRole}
                onChange={(e) => setClubRole(e.target.value)}
                placeholder="Technical Lead"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label htmlFor="lead-coord" className="block text-xs font-medium text-zinc-500">
                Faculty Coordinator
              </label>
              <input
                id="lead-coord"
                required
                value={coordinator}
                onChange={(e) => setCoordinator(e.target.value)}
                placeholder="Prof. Amit Patil"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label htmlFor="lead-proof" className="block text-xs font-medium text-zinc-500">
                Proof Link
              </label>
              <input
                id="lead-proof"
                type="url"
                required
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {isPending ? "Submitting..." : "Submit Event Lead Request"}
          </button>
        </form>
      ) : null}

      {/* Event Cards */}
      {visibleEvents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950">
          No events in this category yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleEvents.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      ev.type === "on_campus"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
                    }`}
                  >
                    {ev.type === "on_campus" ? "On-Campus" : "Off-Campus"}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-zinc-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(ev.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold">{ev.title}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {ev.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {ev.venue}
                </span>
                {ev.link ? (
                  <a
                    href={ev.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100"
                  >
                    Details
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
