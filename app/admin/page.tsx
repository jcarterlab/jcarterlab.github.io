import AdminApp from "@/components/admin/AdminApp";

// The editor. Not linked from the site, kept out of search results and
// the sitemap. Anyone can load it, but nothing can be saved without a
// GitHub token that can write to the repository.
export const metadata = {
  title: "Editor",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
