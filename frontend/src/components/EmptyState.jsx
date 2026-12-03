import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'box', title, text, small = false }) {
  return (
    <div className={`empty-state${small ? ' small' : ''}`}>
      <div className="empty-icon">
        <Icon name={icon} size={24} />
      </div>
      <strong>{title}</strong>
      {text && <span>{text}</span>}
    </div>
  );
}
