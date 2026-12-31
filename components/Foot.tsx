import Clock from "@/components/Clock";
import { site } from "@/content/site";

export default function Foot() {
  return (
    <footer className="foot wrap">
      <span>© {new Date().getFullYear()} {site.name}</span>
      <span>
        Charlottesville, VA · <Clock />
      </span>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
