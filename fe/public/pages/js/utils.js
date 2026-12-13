(() => {
  function formatDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return value;
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  }
  function filterNotes(notes, query) {
    const normalized = String(query ?? '').trim().toLocaleLowerCase('id');
    return notes.filter((note) => `${note.title} ${note.body}`.toLocaleLowerCase('id').includes(normalized));
  }
  function validateReport(report) {
    const fields = ['id', 'category', 'date', 'status', 'description'];
    return fields.every((field) => typeof report?.[field] === 'string' && report[field].trim().length > 0);
  }
  function debounce(callback, delay = 250) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => callback(...args), delay); };
  }
  const utils = { formatDate, filterNotes, validateReport, debounce };
  if (typeof window !== 'undefined') window.NucleoUtils = utils;
  if (typeof module !== 'undefined' && module.exports) module.exports = utils;
})();
