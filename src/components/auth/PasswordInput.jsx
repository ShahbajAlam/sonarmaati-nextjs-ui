import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function PasswordInput({ password, setPassword }) {
  const [showPassword, setShowPassword] = useState(false);

  function toggleEyeIcon() {
    setShowPassword((prevState) => !prevState);
  }

  return (
    <fieldset className="fieldset">
      <label className="label font-bold text-[1rem]" htmlFor="name">
        Password
      </label>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          id="name"
          className="input w-full pr-10"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value.trim())}
        />
        <span className="absolute right-2 top-[50%] translate-y-[-50%]">
          {!showPassword && (
            <EyeOff
              size={20}
              className="cursor-pointer"
              onClick={toggleEyeIcon}
            />
          )}
          {showPassword && (
            <Eye size={20} className="cursor-pointer" onClick={toggleEyeIcon} />
          )}
        </span>
      </div>
    </fieldset>
  );
}
