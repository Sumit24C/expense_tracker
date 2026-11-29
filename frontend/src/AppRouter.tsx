import { Routes, Route } from "react-router-dom";
import App from "./App";
import Home from "./pages/Home";
import HistoryPage from "./pages/History";

function Root() {
  return (
    <Routes>
      <Route element={<App />}>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<HistoryPage />} />
      </Route>
    </Routes>
  );
}

export default Root;
