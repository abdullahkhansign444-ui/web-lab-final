const COLUMNS = ['title', 'description', 'priority', 'dueDate', 'status'];

function cell(value) {
  // A leading ' stops Excel from running text such as =1+1 as a formula
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

// Downloads the given tasks as a file that opens in Excel
export function exportCsv(tasks) {
  const rows = [COLUMNS.join(','), ...tasks.map((task) => COLUMNS.map((name) => cell(task[name])).join(','))];
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-tasks.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
