import { Loader } from "lucide-react";
import Link from "next/link";
import EmailInput from "./EmailInput";

const formClass =
  "w-full flex flex-col gap-3 px-5 py-10 rounded-2xl shadow-[0_0_35px_rgba(100,116,139,0.15)]";

export default function SendOTP({
  handleSendOTP,
  email,
  setEmail,
  submitted,
  isValidEmail,
  error,
  loading,
}) {
  return (
    <div className="fixed inset-0 px-5 flex justify-center items-center">
      <form className={formClass} onSubmit={handleSendOTP}>
        <h2 className="text-2xl font-bold text-center mb-2">Create Account</h2>

        <EmailInput email={email} setEmail={setEmail} />

        {(email.length > 0 || submitted) && !isValidEmail && (
          <p className="text-red-600 text-sm">
            {!email
              ? "Email is required."
              : "Please enter a valid email address."}
          </p>
        )}

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          className="btn btn-primary text-lg"
          disabled={loading.sendOTP}
          type="submit"
        >
          {loading.sendOTP ? <Loader className="animate-spin" /> : "GET OTP"}
        </button>

        <p className="text-center">
          Already registered?{" "}
          <Link href="/login" className="font-bold">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
