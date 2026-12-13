import ClientMarquee from "./ClientMarquee";

/**
 * The client strip sits directly under the hero and appears once: immediate
 * proof before the visitor reads a single claim. It has no heading: the logos
 * speak for themselves.
 */
export default function TrustedBrands() {
  return (
    <section
      id="clients"
      className="relative overflow-x-clip pb-8 pt-4 sm:pb-10 sm:pt-5"
    >
      <ClientMarquee />
    </section>
  );
}
