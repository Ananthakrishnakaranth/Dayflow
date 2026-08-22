"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, apiErrorMessage, fileUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { EmployeeDetail } from "@/types/employee";

export default function EditProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [phone, setPhone] = useState("");
  const [residingAddress, setResidingAddress] = useState("");
  const [about, setAbout] = useState("");
  const [whatILoveAboutJob, setWhatILoveAboutJob] = useState("");
  const [interestsAndHobbies, setInterestsAndHobbies] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .get(`/employees/${user.id}`)
      .then((res) => {
        const data: EmployeeDetail = res.data.data;
        setEmployee(data);
        setPhone(data.phone ?? "");
        setResidingAddress(data.residingAddress ?? "");
        setAbout(data.about ?? "");
        setWhatILoveAboutJob(data.whatILoveAboutJob ?? "");
        setInterestsAndHobbies(data.interestsAndHobbies ?? "");
      })
      .catch((err) => setError(apiErrorMessage(err, "Could not load your profile.")))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        await api.post(`/employees/${user.id}/avatar`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      await api.patch(`/employees/${user.id}`, {
        phone,
        residingAddress,
        about,
        whatILoveAboutJob,
        interestsAndHobbies,
      });

      await refreshUser();
      setMessage("Profile changes saved successfully.");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save your changes."));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !employee) {
    return <p className="py-10 text-center text-sm text-gray-400">Loading…</p>;
  }

  const avatarPreview = avatarFile ? URL.createObjectURL(avatarFile) : fileUrl(employee.profilePictureUrl);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Profile</h1>
        <p className="mt-2 text-gray-500">Update your personal information.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Picture */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Profile Picture</h2>

          <div className="mt-5 flex items-center gap-5">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border bg-gray-100 text-2xl font-semibold text-gray-500">
              {avatarPreview ? (
                <img src={avatarPreview} alt={employee.firstName} className="h-full w-full object-cover" />
              ) : (
                employee.firstName.charAt(0)
              )}
            </div>

            <label className="cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-gray-50">
              Change Picture
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </section>

        {/* Read-only identity */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Identity</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <ReadOnly label="Full Name" value={`${employee.firstName} ${employee.lastName}`} />
            <ReadOnly label="Email" value={employee.email} />
            <ReadOnly label="Employee ID" value={employee.employeeId} />
            <ReadOnly label="Department" value={employee.department ?? "—"} />
          </div>
          <p className="mt-3 text-xs text-gray-500">Name and job details can only be changed by an administrator.</p>
        </section>

        {/* Editable personal fields */}
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">Contact</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Phone</label>
              <input
                type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Residing Address</label>
              <input
                type="text" value={residingAddress} onChange={(e) => setResidingAddress(e.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-semibold">About Me</h2>
          <textarea
            value={about} onChange={(e) => setAbout(e.target.value)} rows={4}
            className="mt-5 w-full resize-none rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
            placeholder="Tell us about yourself..."
          />

          <h2 className="mt-6 text-xl font-semibold">What I Love About My Job</h2>
          <textarea
            value={whatILoveAboutJob} onChange={(e) => setWhatILoveAboutJob(e.target.value)} rows={3}
            className="mt-5 w-full resize-none rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
          />

          <h2 className="mt-6 text-xl font-semibold">Interests &amp; Hobbies</h2>
          <textarea
            value={interestsAndHobbies} onChange={(e) => setInterestsAndHobbies(e.target.value)} rows={3}
            className="mt-5 w-full resize-none rounded-xl border px-4 py-3 outline-none transition focus:ring-2 focus:ring-black"
          />
        </section>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>}
        {message && <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">{message}</div>}

        <section className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <a href="/profile" className="rounded-xl border px-6 py-3 text-center text-sm font-medium transition hover:bg-gray-50">
            Cancel
          </a>
          <button
            type="submit" disabled={saving}
            className="rounded-xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </section>
      </form>
    </main>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        type="text" value={value} disabled
        className="mt-2 w-full cursor-not-allowed rounded-xl border bg-gray-100 px-4 py-3 text-gray-500"
      />
    </div>
  );
}
