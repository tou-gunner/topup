import { Header } from "@/shared/components/header";
import { Footer } from "@/shared/components/footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6">
        {children}
      </main>
      <Footer />
    </>
  );
}
