import { useEffect, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const Settings = () => {
  const { user, setUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const fetchCurrentUser = async () => {
    try {
      setLoadingProfile(true);

      const response = await api.get("/auth/get-current-user");
      const currentUser = response.data.data;

      setName(currentUser?.name || "");
      setEmail(currentUser?.email || "");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load account settings."
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const handleUpdateProfile = async () => {
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await api.patch("/user/update-profile", {
        name: name.trim(),
      });

      const updatedUser = response.data.data;

      setName(updatedUser.name);

      if (setUser) {
        setUser((currentUser) => ({
          ...currentUser,
          ...updatedUser,
        }));
      }

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("Complete all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    if (oldPassword === newPassword) {
      toast.error(
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      await api.post("/auth/change-password", {
        oldPassword,
        newPassword,
      });

      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Password changed successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to change your password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loadingProfile) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-[75vh] max-w-5xl items-center justify-center px-5">
          <div className="flex items-center gap-3 text-sm font-medium text-black/45">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
            Loading settings
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <div className="mx-auto max-w-5xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <section className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
            Account
          </p>

          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.06em] sm:text-6xl">
            Settings.
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-6 text-black/50">
            Manage your EventFlow profile and account security.
          </p>
        </section>

        <div className="mt-16">
          <section>
            <div className="border-b border-black/[0.08] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEECFF]">
                  <User size={18} className="text-[#635BFF]" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.03em]">
                    Profile
                  </h2>

                  <p className="mt-0.5 text-sm text-black/40">
                    Your personal account information
                  </p>
                </div>
              </div>
            </div>

            <div className="max-w-2xl py-8">
              <div>
                <label
                  htmlFor="name"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
                >
                  Name
                </label>

                <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
                  <User
                    size={18}
                    className="shrink-0 text-black/30"
                  />

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className="w-full bg-transparent text-base outline-none placeholder:text-black/25"
                  />
                </div>
              </div>

              <div className="mt-8">
                <label
                  htmlFor="email"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
                >
                  Email address
                </label>

                <div className="mt-3 flex items-center gap-3 border-b border-black/[0.08] pb-3">
                  <Mail
                    size={18}
                    className="shrink-0 text-black/25"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    readOnly
                    className="w-full cursor-not-allowed bg-transparent text-base text-black/40 outline-none"
                  />

                  <span className="shrink-0 rounded-full bg-black/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-black/35">
                    Read only
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-black/35">
                  Your account email cannot be changed from this page.
                </p>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <button
                  onClick={handleUpdateProfile}
                  disabled={
                    savingProfile ||
                    !name.trim() ||
                    name.trim() === user?.name
                  }
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {savingProfile ? (
                    "Saving..."
                  ) : (
                    <>
                      <Check size={16} />
                      Save changes
                    </>
                  )}
                </button>

                {name.trim() === user?.name && (
                  <span className="text-xs font-medium text-black/30">
                    No unsaved changes
                  </span>
                )}
              </div>
            </div>
          </section>

          <section className="mt-12">
            <div className="border-b border-black/[0.08] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEECFF]">
                  <ShieldCheck
                    size={18}
                    className="text-[#635BFF]"
                  />
                </div>

                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.03em]">
                    Security
                  </h2>

                  <p className="mt-0.5 text-sm text-black/40">
                    Update your account password
                  </p>
                </div>
              </div>
            </div>

            <div className="max-w-2xl py-8">
              <PasswordInput
                id="oldPassword"
                label="Current password"
                value={oldPassword}
                onChange={setOldPassword}
                visible={showOldPassword}
                onToggle={() =>
                  setShowOldPassword((current) => !current)
                }
                autoComplete="current-password"
              />

              <div className="mt-8">
                <PasswordInput
                  id="newPassword"
                  label="New password"
                  value={newPassword}
                  onChange={setNewPassword}
                  visible={showNewPassword}
                  onToggle={() =>
                    setShowNewPassword((current) => !current)
                  }
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div className="mt-8">
                <PasswordInput
                  id="confirmPassword"
                  label="Confirm new password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  visible={showConfirmPassword}
                  onToggle={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  autoComplete="new-password"
                  placeholder="Enter new password again"
                />

                {confirmPassword &&
                  newPassword !== confirmPassword && (
                    <p className="mt-2 text-xs font-medium text-red-500">
                      Passwords don't match.
                    </p>
                  )}
              </div>

              <div className="mt-7 flex items-start gap-3 rounded-2xl bg-[#EEECFF] px-4 py-4">
                <LockKeyhole
                  size={17}
                  className="mt-0.5 shrink-0 text-[#635BFF]"
                />

                <p className="text-xs leading-5 text-black/55">
                  Changing your password will also send a security
                  notification to your account email.
                </p>
              </div>

              <button
                onClick={handleChangePassword}
                disabled={
                  changingPassword ||
                  !oldPassword ||
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword
                }
                className="mt-8 flex cursor-pointer items-center gap-2 rounded-full bg-[#635BFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#554DE8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LockKeyhole size={16} />

                {changingPassword
                  ? "Changing password..."
                  : "Change password"}
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  placeholder,
}) => {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
      >
        {label}
      </label>

      <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
        <LockKeyhole
          size={18}
          className="shrink-0 text-black/30"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full bg-transparent text-base outline-none placeholder:text-black/25"
        />

        <button
          type="button"
          onClick={onToggle}
          className="cursor-pointer text-black/30 transition hover:text-black"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
};

export default Settings;