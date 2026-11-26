// Hand-drawn SVG charts: a spending donut and monthly income/spending bars.
//
// Both charts are plain SVG built from numbers, with no library and no
// network. They only ever draw the figures the store computed, so a chart
// can never disagree with the tables on the same page.

const TAU = Math.PI * 2;

function polar(cx, cy, radius, angle) {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function arcPath(cx, cy, radius, startAngle, endAngle) {
  const [x1, y1] = polar(cx, cy, radius, startAngle);
  const [x2, y2] = polar(cx, cy, radius, endAngle);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Donut of one month's spending, one slice per category that has spending.
// parts: [{ label, value, color }]. The hole in the middle names the total.
export function donutChart(parts, total, money) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const outer = 96;
  const inner = 62;
  const start = -Math.PI / 2;
  if (total <= 0 || parts.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending this month" class="donut">
      <circle cx="${cx}" cy="${cy}" r="${outer}" fill="none" stroke="#e5e7eb" stroke-width="34"></circle>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">$0.00</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-caption">spent</text>
    </svg>`;
  }
  let angle = start;
  const slices = parts.map((part) => {
    const fraction = part.value / total;
    const sweep = fraction * TAU;
    const gap = parts.length > 1 ? 0.02 : 0;
    const path = arcPath(cx, cy, (outer + inner) / 2, angle + gap, angle + sweep - gap);
    const slice = `<path d="${path}" fill="none" stroke="${part.color}" stroke-width="${outer - inner}"></path>`;
    angle += sweep;
    return slice;
  });
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${money(total)}" class="donut">
    ${slices.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-caption">spent this month</text>
  </svg>`;
}

// Grouped bars: one pair (income, spending) per month.
// months: [{ key, label, income, spending }]. Months with no data draw flat
// bars at the baseline and are labelled "No data yet" underneath.
export function monthlyBars(months, money) {
  const width = 640;
  const height = 260;
  const padLeft = 56;
  const padBottom = 44;
  const padTop = 16;
  const chartHeight = height - padTop - padBottom;
  const chartWidth = width - padLeft - 16;
  const maxValue = Math.max(1, ...months.flatMap((m) => [m.income, m.spending]));
  const slot = chartWidth / months.length;
  const barWidth = Math.min(34, (slot - 18) / 2);
  const y = (value) => padTop + chartHeight - (value / maxValue) * chartHeight;
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padTop + chartHeight - f * chartHeight;
    const label = money(maxValue * f);
    return `<line x1="${padLeft}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="grid-line"></line>
      <text x="${padLeft - 8}" y="${gy + 4}" text-anchor="end" class="axis-label">${label}</text>`;
  });
  const bars = months
    .map((m, i) => {
      const x = padLeft + i * slot + (slot - barWidth * 2 - 6) / 2;
      const incomeBar = `<rect x="${x.toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barWidth}" height="${(padTop + chartHeight - y(m.income)).toFixed(1)}" rx="3" fill="#166534">
        <title>${m.label} income ${money(m.income)}</title></rect>`;
      const spendingBar = `<rect x="${(x + barWidth + 6).toFixed(1)}" y="${y(m.spending).toFixed(1)}" width="${barWidth}" height="${(padTop + chartHeight - y(m.spending)).toFixed(1)}" rx="3" fill="#b45309">
        <title>${m.label} spending ${money(m.spending)}</title></rect>`;
      const note = m.income === 0 && m.spending === 0
        ? `<text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${padTop + chartHeight - 8}" text-anchor="middle" class="axis-label">No data yet</text>`
        : '';
      return `${incomeBar}${spendingBar}
      <text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 16}" text-anchor="middle" class="axis-label">${m.label}</text>${note}`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly income and spending for the last six months" class="bars">
    ${gridLines.join('')}
    ${bars}
    <line x1="${padLeft}" y1="${padTop + chartHeight}" x2="${width - 8}" y2="${padTop + chartHeight}" class="axis-line"></line>
  </svg>
  <p class="legend"><span class="swatch" style="background:#166534"></span> Income
  <span class="swatch" style="background:#b45309"></span> Spending</p>`;
}
