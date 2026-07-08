/**
 * Formats a UTC or ISO date string into Indian Standard Time (IST).
 * Output format: "08 Jul 2026, 02:45 PM IST"
 * 
 * @param {string|null|undefined} dateString - The ISO date string
 * @returns {string} The formatted date in IST
 */
export function formatToIST(dateString) {
  if (!dateString || dateString === 'N/A') return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    // Use Intl.DateTimeFormat with Asia/Kolkata timezone to extract date parts in IST
    const options = {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };

    const formatter = new Intl.DateTimeFormat('en-IN', options);
    const parts = formatter.formatToParts(date);

    let day = '', month = '', year = '', hour = '', minute = '', dayPeriod = '';
    for (const part of parts) {
      if (part.type === 'day') day = part.value;
      if (part.type === 'month') month = part.value;
      if (part.type === 'year') year = part.value;
      if (part.type === 'hour') hour = part.value;
      if (part.type === 'minute') minute = part.value;
      if (part.type === 'dayPeriod') dayPeriod = part.value.toUpperCase();
    }

    return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod} IST`;
  } catch (error) {
    console.error("Error formatting date to IST:", error);
    return dateString;
  }
}
