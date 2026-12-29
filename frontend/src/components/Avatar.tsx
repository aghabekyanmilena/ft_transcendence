interface Props {
  user: { displayName: string; avatarFile: string | null };
  className: string; // the size, e.g. "size-10"
}

// A user's round picture, or the default one. Use it everywhere a user is shown.
export function Avatar({ user, className }: Props) {
  return (
    <img
      src={user.avatarFile ? `/api/users/avatars/${user.avatarFile}` : '/default-avatar.svg'}
      alt={`Picture of ${user.displayName}`}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
