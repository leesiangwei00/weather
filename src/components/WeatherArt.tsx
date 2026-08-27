interface WeatherArtProps {
  /** OpenWeather condition headline, e.g. "Clouds". */
  condition: string;
  className?: string;
}

/** Conditions that show the sun; everything else uses the overcast cloud. */
const SUNNY_CONDITIONS = new Set(["Clear", "Clouds"]);

export function WeatherArt({ condition, className }: WeatherArtProps) {
  const src = SUNNY_CONDITIONS.has(condition) ? "/sun.png" : "/cloud.png";
  return (
    <img
      src={src}
      alt={condition}
      loading="lazy"
      decoding="async"
      className={className ?? "h-24 w-24 object-contain"}
    />
  );
}
