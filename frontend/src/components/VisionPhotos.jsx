import { PhotoFrame } from "@/components/Photo";
import { usePhotos } from "@/hooks/usePhotos";

export const VisionPhotos = ({ className = "" }) => {
  const { photos } = usePhotos("vision");
  if (!photos.length) return null;
  const [a, b, c] = photos;
  return (
    <div data-testid="vision-photos" className={`grid grid-cols-2 items-start gap-3 sm:grid-cols-3 ${className}`}>
      <PhotoFrame photo={a} ratio="aspect-[4/5]" alt={a.caption || "Goyal Academy"} testid="vision-photo-0" />
      {b && <PhotoFrame photo={b} ratio="aspect-[4/5]" className="sm:translate-y-8" alt={b.caption || "Goyal Academy"} testid="vision-photo-1" />}
      {c && <PhotoFrame photo={c} ratio="aspect-[4/5]" className="col-span-2 sm:col-span-1" alt={c.caption || "Goyal Academy"} testid="vision-photo-2" />}
    </div>
  );
};
