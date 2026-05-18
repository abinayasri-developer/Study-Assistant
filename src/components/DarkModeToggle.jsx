export default function DarkModeToggle({ value, onToggle }) {
  return (
    <button className="toggle-button" onClick={onToggle}>
      {value ? 'Light Mode' : 'Dark Mode'}
    </button>
  );
}
