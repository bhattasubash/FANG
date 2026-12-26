'use client';

/** Authentic high-resolution Windows XP icons from the user's MarchMountain icon pack. */

function XpIconImg({
  src,
  size = 40,
  alt = '',
}: {
  src: string;
  size?: number;
  alt?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className="pointer-events-none select-none object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]"
    />
  );
}

export function IconFolder({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/folder.png" size={size} />;
}

export function IconCameraRoll({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/camera.png" size={size} />;
}

export function IconFilmStrip({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/get-pics.png" size={size} />;
}

export function IconZineStudio({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/studio.png" size={size} />;
}

export function IconNotepad({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/notepad.png" size={size} />;
}

export function IconRecycleBin({ size = 40, full = false }: { size?: number; full?: boolean }) {
  return (
    <XpIconImg
      src={full ? '/assets/xp-icons/bin-full.png' : '/assets/xp-icons/bin-empty.png'}
      size={size}
    />
  );
}

export function IconInfoBadge({ size = 24 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/info.png" size={size} />;
}

export function IconWarnBadge({ size = 32 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/alert.png" size={size} />;
}

export function IconPrinter({ size = 24 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/print-photos.png" size={size} />;
}

export function IconVolume({ size = 16, muted = false }: { size?: number; muted?: boolean }) {
  return (
    <XpIconImg
      src={muted ? '/assets/xp-icons/mute.png' : '/assets/xp-icons/volume.png'}
      size={size}
    />
  );
}

export function IconDisplay({ size = 16 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/display.png" size={size} />;
}

export function IconPictures({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/pictures.png" size={size} />;
}

export function IconZip({ size = 18 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/zip.png" size={size} />;
}

export function IconEmail({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/email.png" size={size} />;
}

export function IconCoffee({ size = 40 }: { size?: number }) {
  return <XpIconImg src="/assets/xp-icons/coffee.png" size={size} />;
}
