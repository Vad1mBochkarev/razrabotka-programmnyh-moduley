import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import Portfolio from '@/components/Portfolio';
import Resume from '@/components/Resume';
import Clients from '@/components/Clients';
import Pricing from '@/components/Pricing';
import Blog from '@/components/Blog';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <Features />
      <Portfolio />
      <Resume />
      <Clients />
      <Pricing />
      <Blog />
      <Contact />
      <Footer />
    </main>
  );
}
