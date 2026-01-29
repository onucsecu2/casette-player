import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "@/components/ui/provider"
import Home from "@/pages/Home/Home";

function App() {
    return (
        <Provider>
            <Home />
        </Provider>
    )
}

createRoot(document.getElementById("root")).render(<App />);