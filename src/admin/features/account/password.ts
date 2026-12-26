/** Same rules as server/src/services/password.js, checked early for a friendlier message. */
export const MIN_PASSWORD_LENGTH = 8;

export function passwordProblem(pw: string) {
  if (pw.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return "Use both letters and numbers";
  return "";
}
