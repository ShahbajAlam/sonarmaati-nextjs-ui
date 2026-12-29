export default function OTPInput({ otp, setOtp }) {
  return (
    <div className="flex justify-center">
      <label className="otp otp-xl">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <input
          type="text"
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          pattern="[0-9]{6}"
          value={otp}
          onChange={(e) => {
            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
          }}
        />
      </label>
    </div>
  );
}
