import type { AvatarKey } from '../types';
import { getAvatarEmoji } from '../utils/collegeLogic';

interface StudentAvatarProps {
  photoUrl?: string;
  avatar: AvatarKey;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'w-10 h-10 text-xl',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-16 h-16 text-4xl',
  xl: 'w-20 h-20 sm:w-24 sm:h-24 text-5xl',
};

export function StudentAvatar({
  photoUrl,
  avatar,
  name = 'Élève',
  size = 'md',
}: StudentAvatarProps) {
  const hasPhoto = Boolean(photoUrl && photoUrl.trim().length > 0);
  const dim = SIZE_CLASSES[size];

  if (hasPhoto) {
    return (
      <img
        src={photoUrl}
        alt={`Photo de ${name}`}
        referrerPolicy="no-referrer"
        className={`${dim} rounded-full object-cover border-2 border-blue-200 bg-blue-50 shrink-0 shadow-xs`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dim} rounded-full bg-blue-50 border-2 border-blue-200 flex items-center justify-center shrink-0`}
    >
      {getAvatarEmoji(avatar)}
    </div>
  );
}
