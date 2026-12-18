import { Outlet, useNavigation } from "react-router";

import Footer from "@/shared/components/Footer/Footer";
import { FlashNotication } from "@/shared/components/FlashNotication/FlashNotication";
import Header from "@/shared/components/Header/Header";

export default function App() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div className="app-layout">
      <Header />
      <main className="app" aria-busy={isLoading}>
        {isLoading && <output>Loading page…</output>}
        <Outlet />
      </main>
      <Footer />
      <FlashNotication />
    </div>
  );
}
