export function acceptsNumericText(text, precision = 0) {
  return (precision ? new RegExp(`^\\d*(?:\\.\\d{0,${precision}})?$`) : /^\d*$/).test(text);
}
