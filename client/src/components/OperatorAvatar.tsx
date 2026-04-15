import type { OperatorProfile } from '../services/operatorSession';

interface OperatorAvatarProps {
  operator: OperatorProfile;
  compact?: boolean;
}

export function OperatorAvatar({ operator, compact = false }: OperatorAvatarProps) {
  return (
    <span
      className={`operator-avatar ${operator.accent} ${operator.tone} operator-avatar-${operator.avatarStyle}${compact ? ' operator-avatar-compact' : ''}`}
      aria-hidden="true"
    >
      <span className="operator-avatar-head" />
      <span className="operator-avatar-body" />
    </span>
  );
}
