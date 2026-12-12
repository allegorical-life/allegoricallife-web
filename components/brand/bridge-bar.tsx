/** The Domestication to Feralization gradient with its three labeled stops. */
export function BridgeBar() {
  return (
    <div>
      <div
        role="img"
        aria-label="Gradient from Sovereign Indigo through Cobalt to Biofilm Viridian"
        className="bg-domestication-feralization h-6 w-full rounded-full"
      />
      <div className="mt-2 grid grid-cols-3 text-xs text-muted-foreground">
        <span>
          <strong className="block text-sm text-foreground">Domestication</strong>
          Genomic alignment bound to the makers&apos; intent
        </span>
        <span className="text-center">
          <strong className="block text-sm text-foreground">Taming / Skin</strong>
          Context and enclosure: active governance
        </span>
        <span className="text-right">
          <strong className="block text-sm text-foreground">Feralization</strong>
          The genome leaves its skin and its taming behind
        </span>
      </div>
    </div>
  );
}
