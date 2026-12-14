// Evita reservar una matriz cuadrática para archivos grandes. En ese caso
// muestra el bloque modificado entre el prefijo y el sufijo comunes.
export function changedLines(before: string, after: string) {
  const a = before.replaceAll("\r\n", "\n").split("\n");
  const b = after.replaceAll("\r\n", "\n").split("\n");
  let i = 0, j = 0, endA = a.length, endB = b.length;
  while (i < endA && j < endB && a[i] === b[j]) { i++; j++; }
  while (i < endA && j < endB && a[endA - 1] === b[endB - 1]) { endA--; endB--; }
  const lines: string[] = [];
  const start = i, width = endB - j + 1;
  const cells = (endA - i + 1) * width;
  const lengths = cells <= 250000 ? new Uint32Array(cells) : null;
  const index = (row: number, col: number) => (row - start) * width + col - start;
  if (lengths) {
    for (let x = endA - 1; x >= i; x--) for (let y = endB - 1; y >= j; y--) {
      lengths[index(x, y)] = a[x] === b[y] ? 1 + lengths[index(x + 1, y + 1)]
        : Math.max(lengths[index(x + 1, y)], lengths[index(x, y + 1)]);
    }
  }
  while (i < endA || j < endB) {
    if (i < endA && j < endB && a[i] === b[j]) { i++; j++; }
    else if (j >= endB || (i < endA && (!lengths || lengths[index(i + 1, j)] >= lengths[index(i, j + 1)]))) {
      lines.push(`− ${i + 1}  ${a[i++]}`);
    } else lines.push(`+ ${j + 1}  ${b[j++]}`);
  }
  return lines;
}
