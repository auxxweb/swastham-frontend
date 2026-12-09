import Button from "../components/ui/Button.jsx";
import { Seo } from "../lib/seo.jsx";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found | Swastam Interiors" description="The page you were looking for could not be found." path="/404/" noindex />
      <section className="page-hero" style={{ minHeight: "80svh" }}>
        <div className="container">
          <p className="eyebrow">Error 404</p>
          <h1 className="page-hero__title">This room hasn’t been built yet.</h1>
          <p className="lead page-hero__lead">The page you were looking for has moved or doesn’t exist.</p>
          <div className="btn-row" style={{ marginTop: "2rem" }}>
            <Button to="/">Back to Home</Button>
            <Button to="/projects/" variant="ghost">
              View Projects
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
