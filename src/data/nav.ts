export type NavLinkItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export const navLinks: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Certification", href: "/certifications" },
  { label: "Products", href: "/products" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/#contact" },
  { label: "Gallery", href: "/#exhibitions" },
  { label: "Career", href: "/career" },
];
