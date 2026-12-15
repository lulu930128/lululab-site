import Hero from "./components/Hero";
import CategorySection from "./components/CategorySection";
import CurrentFocusSection from "./components/CurrentFocusSection";
import LifestyleSection from "./components/LifestyleSection";
import ShowcaseSection from "./components/ShowcaseSection";

export default function HomePage() {
  return (
    <main className="platform-frame editorial">
      <Hero />
      <CategorySection />
      <ShowcaseSection />
      <div className="editorial-notes">
        <CurrentFocusSection />
        <LifestyleSection />
      </div>
      <footer className="platform-footer">© {new Date().getFullYear()} LULULAB</footer>
    </main>
  );
}
