interface AvatarProps {
  src?: string;
  alt?: string;
  size?: number;
  username?: string;
}

export default function Avatar({ src, alt = '', size = 32, username }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className="avatar"
        style={{ width: size, height: size }}
      />
    );
  }

  const letter = (username || alt || '?')[0].toUpperCase();

  return (
    <div
      className="avatar-placeholder"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {letter}
    </div>
  );
}
