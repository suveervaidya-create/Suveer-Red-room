/**
 * True while a social URL is still a bare platform root (instagram.com rather
 * than instagram.com/your-handle). Placeholders are shown but never turned into
 * a live link, so a visitor cannot be sent to an unrelated platform home page
 * and the schema never claims a profile that does not exist.
 */
export function isPlaceholderSocial(href: string): boolean {
  try {
    return new URL(href).pathname.replace(/\/+$/, "").length === 0;
  } catch {
    return true;
  }
}

export const site = {
  name: "Red Room Picture",
  tagline: "Creative Studio × Growth Partner",
  whatsappNumber: "919289187338",
  whatsappUrl: "https://wa.me/919289187338",
  email: "workwith@redroompicture.com",
  emailHref: "mailto:workwith@redroompicture.com",
  phone: "+91 92891 87338",
  phoneHref: "tel:+919289187338",
  socials: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/redroompicture",
      icon: "instagram" as const,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/redroompicture",
      icon: "linkedin" as const,
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/@redroompicture",
      icon: "youtube" as const,
    },
  ],
};
