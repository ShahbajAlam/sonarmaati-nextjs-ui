export default function UsernameInput({ username, setUsername }) {
  return (
    <fieldset className="fieldset">
      <label className="label font-bold text-[1rem]" htmlFor="username">
        Username
      </label>
      <input
        type="text"
        id="username"
        className="input w-full"
        placeholder="Enter your username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
    </fieldset>
  );
}
