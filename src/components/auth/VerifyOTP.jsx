import { Loader } from "lucide-react";
import OTPInput from "./OTPInput";

const formClass =
  "w-full flex flex-col gap-3 px-5 py-10 rounded-2xl shadow-[0_0_35px_rgba(100,116,139,0.15)]";

export default function VerifyOTP({
  handleVerifyOTP,
  otp,
  setOtp,
  error,
  loading,
  resendTimer,
  handleSendOTP,
}) {
  return (
    <div className="fixed inset-0 px-5 flex justify-center items-center">
      <form className={formClass} onSubmit={handleVerifyOTP}>
        <h2 className="text-2xl font-bold text-center mb-2">Verify Email</h2>

        <p className="text-sm text-base-content/70 text-center mb-3">
          Enter the OTP sent to your email address.
        </p>

        <OTPInput otp={otp} setOtp={setOtp} />
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          className="btn btn-primary text-lg"
          disabled={loading.verifyOTP}
          type="submit"
        >
          {loading.verifyOTP ? (
            <Loader className="animate-spin" />
          ) : (
            "VERIFY OTP"
          )}
        </button>

        <div className="text-lg text-center">
          {resendTimer > 0 ? (
            <p>
              Resend OTP in{" "}
              <span className="font-bold">
                {Math.floor(resendTimer / 60)}:
                {String(resendTimer % 60).padStart(2, "0")}
              </span>
            </p>
          ) : (
            <button
              type="button"
              className="text-lg btn btn-soft btn-secondary w-full"
              onClick={handleSendOTP}
              disabled={loading.sendOTP}
            >
              {loading.sendOTP ? (
                <Loader className="animate-spin" />
              ) : (
                "Resend OTP"
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
