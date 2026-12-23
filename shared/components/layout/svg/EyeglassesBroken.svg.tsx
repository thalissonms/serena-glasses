/**
 * Component: EyeglassesBroken — ícone vetorial de óculos quebrados controlado por currentColor.
 *
 * Inline SVG derivado de public/img/eyeglases_broken.svg para permitir tinting dinâmico
 * por tema (brand-pink no claro, brand-purple no escuro) e drop-shadow na silhueta.
 *
 * Usado em: NotFoundContent (página 404).
 */
export function EyeglassesBroken({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="m57.636 30.2-14.867-17.84a1 1 0 0 0 -.769-.36h-7a1 1 0 0 0 -1 1v4a1 1 0 0 0 1 1h5.485l8.572 12h-9.057a7 7 0 0 0 -6.92 6h-2.16a6.963 6.963 0 0 0 -2.508-4.432 1 1 0 0 0 -1.116-.1l-4.781 2.656a1 1 0 0 0 -.5 1.07l.821 4.108-5.329 1.6 1.2-1.2a1 1 0 0 0 .263-.95l-.882-3.528 2.812-3.61a1 1 0 0 0 -.789-1.614h-5.168l8.572-12h5.485a1 1 0 0 0 1-1v-4a1 1 0 0 0 -1-1h-7a1 1 0 0 0 -.769.36l-14.867 17.84a7.006 7.006 0 0 0 -5.364 6.8v8a7.008 7.008 0 0 0 7 7h8a15.013 15.013 0 0 0 14.125-10h3.75a15.013 15.013 0 0 0 14.125 10h8a7.008 7.008 0 0 0 7-7v-8a7.006 7.006 0 0 0 -5.364-6.8zm-15.823-13.781a1 1 0 0 0 -.813-.419h-5v-2h5.531l13.334 16h-3.351zm-19.344-2.419h5.531v2h-5a1 1 0 0 0 -.813.419l-9.701 13.581h-3.351zm-6.469 36h-8a5.006 5.006 0 0 1 -5-5v-8a5.006 5.006 0 0 1 5-5h10.066l-1.855 2.386a1 1 0 0 0 -.181.857l.863 3.45-3.6 3.6a1 1 0 0 0 .994 1.665l10-3a1 1 0 0 0 .693-1.158l-.856-4.284 3.511-1.951a4.975 4.975 0 0 1 1.365 3.435 13.015 13.015 0 0 1 -13 13zm14.7-10a15.117 15.117 0 0 0 .251-2h2.1a15.117 15.117 0 0 0 .251 2zm30.3 5a5.006 5.006 0 0 1 -5 5h-8a13.015 13.015 0 0 1 -13-13 5.006 5.006 0 0 1 5-5h16a5.006 5.006 0 0 1 5 5z" />
      <path d="m25.553 22.105-4 2a1 1 0 0 0 -.353 1.5l3 4a1 1 0 0 0 1.786-.435l1-6a1 1 0 0 0 -1.433-1.06zm-1.153 4.425-.878-1.172 1.171-.586z" />
      <path d="m31 28h2v2h-2z" />
      <path d="m9 38h2v2h-2z" />
      <path d="m19 45h2v2h-2z" />
    </svg>
  );
}
