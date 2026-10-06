import { useState, useEffect } from "react";
import { Save, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import Cookies from "js-cookie";
import { useToast } from "@/components/ui/toast";
import { editUser } from "@/actions/users/editUser";

interface ProfileFormProps {
  onSave: () => void;
}

function readUserBlob(): Record<string, unknown> {
  try {
    const raw = Cookies.get("userData") || "";
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  try {
    if (typeof window !== "undefined") {
      const raw = sessionStorage.getItem("userData") || localStorage.getItem("userData");
      if (raw) return JSON.parse(raw);
    }
  } catch {
    /* ignore */
  }
  return {};
}

export default function ProfileForm({ onSave }: ProfileFormProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [userId, setUserId] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [originalData, setOriginalData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  useEffect(() => {
    const userData = readUserBlob();
    const id =
      Cookies.get("userId") ||
      (typeof window !== "undefined"
        ? sessionStorage.getItem("userId") || localStorage.getItem("userId") || ""
        : "") ||
      String(userData.userId || "");

    setUserId(id);

    const firstName = String(
      userData.firstName ||
        (typeof window !== "undefined"
          ? sessionStorage.getItem("userFirstName") || localStorage.getItem("userFirstName")
          : "") ||
        "",
    );
    const lastName = String(
      userData.lastName ||
        (typeof window !== "undefined"
          ? sessionStorage.getItem("userLastName") || localStorage.getItem("userLastName")
          : "") ||
        "",
    );
    const phone = String(
      userData.phone ||
        userData.phoneNumber ||
        (typeof window !== "undefined"
          ? sessionStorage.getItem("userPhone") || localStorage.getItem("userPhone")
          : "") ||
        "",
    );
    const email = String(
      userData.email ||
        (typeof window !== "undefined"
          ? sessionStorage.getItem("userEmail") || localStorage.getItem("userEmail")
          : "") ||
        "",
    );

    setFormData({ firstName, lastName, email, phone });
    setOriginalData({ firstName, lastName, phone });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (success) setSuccess(false);
    if (error) setError("");
  };

  const hasChanges = () =>
    formData.firstName !== originalData.firstName ||
    formData.lastName !== originalData.lastName ||
    formData.phone !== originalData.phone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.firstName.trim()) {
      setError("First name is required");
      return;
    }
    if (!formData.lastName.trim()) {
      setError("Last name is required");
      return;
    }
    if (!hasChanges()) {
      setError("No changes to save");
      return;
    }
    if (!userId) {
      setError("User ID not found. Please logout and login again.");
      return;
    }

    setLoading(true);

    try {
      const result = await editUser({
        userId,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone,
      });

      if (!result.status) {
        throw new Error(result.message || "Failed to update profile");
      }

      const fullName = `${formData.firstName} ${formData.lastName}`.trim();

      const existing = readUserBlob();
      const next = {
        ...existing,
        fullName,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      };

      Cookies.set("userData", JSON.stringify(next), {
        expires: 7,
        secure: true,
        sameSite: "lax",
        path: "/",
      });

      if (typeof window !== "undefined") {
        sessionStorage.setItem("userData", JSON.stringify(next));
        sessionStorage.setItem("userFirstName", formData.firstName);
        sessionStorage.setItem("userLastName", formData.lastName);
        sessionStorage.setItem("userName", fullName);
        if (formData.phone) sessionStorage.setItem("userPhone", formData.phone);
      }

      setOriginalData({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: {
            fullName,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
          },
        }),
      );

      setSuccess(true);
      showToast("Profile updated successfully!", "success");
      setTimeout(() => onSave(), 1500);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to update profile";
      setError(errorMsg);
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2.5 text-[var(--pt-text)] outline-none transition-all focus:ring-2 focus:ring-[var(--pt-accent)] disabled:opacity-60";

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="mb-1 text-lg font-bold text-[var(--pt-text)]">
          Profile Updated!
        </h3>
        <p className="text-sm text-[var(--pt-muted)]">
          Your profile has been updated successfully.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 animate-in fade-in duration-500"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--pt-text)]">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="e.g. Onyekachi"
            className={inputClass}
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--pt-text)]">
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="e.g. Ngwobia"
            className={inputClass}
            disabled={loading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--pt-text)]">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={`${inputClass} bg-[var(--pt-surface-hover)]`}
          disabled={true}
        />
        <p className="text-xs text-[var(--pt-muted)]">Email cannot be changed</p>
      </div>

      <button
        type="submit"
        disabled={loading || !hasChanges()}
        className="flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-8 py-2.5 text-[var(--pt-bg)] shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <Save size={18} />
        )}
        Save Profile
      </button>

      {!hasChanges() && !loading && formData.firstName && (
        <p className="text-center text-xs text-[var(--pt-muted)]">
          No changes to save
        </p>
      )}
    </form>
  );
}