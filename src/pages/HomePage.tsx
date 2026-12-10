import { useReveal } from "../hooks/useReveal";
import { About } from "../sections/About/About";
import { Certifications } from "../sections/Certifications/Certifications";
import { ContactForm } from "../sections/Contact/ContactForm";
import { Exhibitions } from "../sections/Exhibitions/Exhibitions";
import { Hero } from "../sections/Hero/Hero";
import { ProductCards } from "../sections/ProductCards/ProductCards";
import { TrendingCarousel } from "../sections/Trending/TrendingCarousel";
import { Videos } from "../sections/Videos/Videos";
import { WhyChoose } from "../sections/WhyChoose/WhyChoose";

export function HomePage() {
  useReveal();

  return (
    <main>
      <Hero />
      <Certifications />
      <TrendingCarousel />
      <ProductCards />
      <Videos />
      <WhyChoose />
      <About />
      <ContactForm />
      <Exhibitions />
    </main>
  );
}
