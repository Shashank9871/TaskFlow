export const TASK_PRIORITIES = ["Low", "Medium", "High"];
export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];

export function toDateInputValue(isoDate) {
  if (!isoDate) return "";
  return String(isoDate).slice(0, 10);
}

export function formatDueDate(isoDate) {
  const datePart = toDateInputValue(isoDate);
  if (!datePart) return "No due date";

  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return "Invalid date";

  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function isOverdue(isoDate, status) {
  if (!isoDate || status === "Completed") return false;
  const duePart = toDateInputValue(isoDate);
  if (!duePart) return false;

  const now = new Date();
  const todayPart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  return duePart < todayPart;
}
