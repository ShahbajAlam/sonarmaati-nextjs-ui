export default function EmailInput({ email, setEmail }) {
  return (
    <fieldset className="fieldset">
      <label className="label font-bold text-[1rem]" htmlFor="email">
        Email ID
      </label>
      <input
        type="text"
        id="email"
        className="input w-full"
        placeholder="example@site.com"
        value={email}
        onChange={(e) => setEmail(e.target.value.trim())}
      />
    </fieldset>
  );
}
