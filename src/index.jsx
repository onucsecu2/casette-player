import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "@/components/ui/provider"
import Home from "@/pages/Home/Home";
import "@fontsource/poppins/index.css";
import { system } from "./theme";


function App() {
    return (
        <Provider value={system}>
            <Home />
        </Provider>
    )
}

createRoot(document.getElementById("root")).render(<App />);