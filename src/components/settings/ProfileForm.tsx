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
      const raw = localStorage.getItem("userData");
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
        ? localStorage.getItem("userId") || ""
        : "") ||
      String(userData.userId || "");

    setUserId(id);

    const firstName = String(
      userData.firstName ||
        (typeof window !== "undefined"
          ? localStorage.getItem("userFirstName")
          : "") ||
        "",
    );
    const lastName = String(
      userData.lastName ||
        (typeof window !== "undefined"
          ? localStorage.getItem("userLastName")
          : "") ||
        "",
    );
    const phone = String(
      userData.phone ||
        userData.phoneNumber ||
        (typeof window !== "undefined"
          ? localStorage.getItem("userPhone")
          : "") ||
        "",
    );
    const email = String(
      userData.email ||
        (typeof window !== "undefined"
          ? localStorage.getItem("userEmail")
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
        localStorage.setItem("userData", JSON.stringify(next));
        localStorage.setItem("userFirstName", formData.firstName);
        localStorage.setItem("userLastName", formData.lastName);
        localStorage.setItem("userName", fullName);
        if (formData.phone) localStorage.setItem("userPhone", formData.phone);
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

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-1">
          Profile Updated!
        </h3>
        <p className="text-sm text-gray-500">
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
        <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="e.g. Onyekachi"
            className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            disabled={loading}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="e.g. Ngwobia"
            className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            disabled={loading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50"
          disabled={true}
        />
        <p className="text-xs text-gray-400">Email cannot be changed</p>
      </div>

      <button
        type="submit"
        disabled={loading || !hasChanges()}
        className="bg-black text-white px-8 py-2.5 rounded-xl flex items-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <Save size={18} />
        )}
        Save Profile
      </button>

      {!hasChanges() && !loading && formData.firstName && (
        <p className="text-xs text-gray-400 text-center">No changes to save</p>
      )}
    </form>
  );
}
function setUserId(_storedUserId: string) {
  throw new Error("Function not implemented.");
}
