export function formatLocalTime(date = new Date()) {
  // Omitting timeZone uses the browser's configured local timezone, including DST.
  const formatter = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });

  return {
    text: formatter.format(date).toUpperCase(),
    timeZone: formatter.resolvedOptions().timeZone,
  };
}
