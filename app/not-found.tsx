import Link from "next/link";

// GitHub Pages serves out/404.html for any address that doesn't exist.
export default function NotFound() {
  return (
    <div className="wrap page-head">
      <h1>Page not found</h1>
      <p className="lead">That page doesn’t exist, or it has moved.</p>
      <p style={{ marginTop: 32 }}>
        <Link className="button primary" href="/">
          Back to the home page
        </Link>
      </p>
    </div>
  );
}
