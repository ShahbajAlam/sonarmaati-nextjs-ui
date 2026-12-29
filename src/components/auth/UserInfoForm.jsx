import { Check, Loader, X } from "lucide-react";
import PasswordInput from "./PasswordInput";
import UsernameInput from "./UsernameInput";

const formClass =
  "w-full flex flex-col gap-3 px-5 py-10 rounded-2xl shadow-[0_0_35px_rgba(100,116,139,0.15)]";

export default function UserInfoForm({
  handleSignup,
  name,
  setName,
  password,
  setPassword,
  loading,
  submitted,
  passwordRules,
  error,
}) {
  return (
    <div className="fixed inset-0 px-5 flex justify-center items-center">
      <form className={formClass} onSubmit={handleSignup}>
        <h2 className="text-2xl font-bold text-center mb-2">Create Account</h2>

        <UsernameInput username={name} setUsername={setName} />
        {submitted && !name.trim() && (
          <p className="text-red-600 text-sm">Username is required.</p>
        )}

        <PasswordInput password={password} setPassword={setPassword} />

        {submitted && !password && (
          <p className="text-red-600 text-sm">Password is required.</p>
        )}

        {password.length > 0 && (
          <div className="flex flex-col gap-1 text-sm">
            {passwordRules.map((rule) => (
              <div
                key={rule.label}
                className={`flex items-center gap-2 ${
                  rule.valid ? "text-green-600" : "text-red-600"
                }`}
              >
                {rule.valid ? <Check size={15} /> : <X size={15} />}
                <span>{rule.label}</span>
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          className="btn btn-primary text-lg"
          disabled={loading.signup}
          type="submit"
        >
          {loading.signup ? <Loader className="animate-spin" /> : "SIGN UP"}
        </button>
      </form>
    </div>
  );
}
