export default function FieldHint({ children }) {
  return <span className="field-hint" tabIndex={0} role="img" aria-label={children} data-tooltip={children} />;
}
