import React from "react";
import { createRoot } from "react-dom/client";
import HomeServices from "./pages/home-services/HomeServices.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HomeServices />
  </React.StrictMode>
);
