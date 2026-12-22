import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Scene } from "@/components/Scene";
import { Services } from "@/components/Services";
import { Skills } from "@/components/Skills";
import { Story } from "@/components/Story";
import { Testimonials } from "@/components/Testimonials";

export default function Home() {
  return (
    <>
      <Scene />
      <Header />
      <main>
        <Hero />
        <Story />
        <div className="ground">
          <Projects />
          <Testimonials />
          <Services />
          <About />
          <Experience />
          <Skills />
        </div>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
