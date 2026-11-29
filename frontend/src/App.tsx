import { Outlet } from "react-router-dom";
import Header from "./components/header/Header";

function App() {
  return (
    <div className="min-h-screen w-full bg-[#f7f8f5]">
      <Header />

      <main className="w-full">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
