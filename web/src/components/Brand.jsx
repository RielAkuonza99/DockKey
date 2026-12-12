export function DogMark({ className = "h-9 w-9" }) {
  return (
    <img
      src="/icons/dockkey-icon.png"
      alt=""
      aria-hidden="true"
      width="512"
      height="512"
      className={`${className} rounded-[24%] object-cover`}
    />
  );
}

export function Mascot({ className = "", alt = "" }) {
  return (
    <img
      src="/brand/rillku-mascot.png"
      alt={alt}
      aria-hidden={alt ? undefined : "true"}
      width="512"
      height="512"
      className={`rounded-full object-cover ${className}`}
    />
  );
}

export function Wordmark({ className = "" }) {
  return (
    <img
      src="/brand/rillku-wordmark.png"
      alt="RillKU"
      width="690"
      height="218"
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

export function DeveloperAvatar({ className = "h-12 w-12" }) {
  return (
    <img
      src="/brand/riel-avatar.png"
      alt="Ilustrasi Riel Akuonza"
      width="512"
      height="512"
      loading="lazy"
      decoding="async"
      className={`${className} rounded-full border border-paper/25 object-cover`}
    />
  );
}
