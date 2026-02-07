import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "@/components/ui/provider"
import Home from "@/pages/Home/Home";
import "@fontsource/poppins/index.css";
import { system } from "./theme";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {Flex} from "@chakra-ui/react";
import Sidebar from "@/pages/Home/Components/Sidebar";
import CassetteBuilder from "@/pages/CassetteBuilder/CassetteBuilder";

function App() {
    return (
        <BrowserRouter>
            <Provider value={system}>
                <Flex minH="100vh">
                    <Sidebar/>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/build" element={<CassetteBuilder />} />
                    </Routes>
                </Flex>
            </Provider>
        </BrowserRouter>
    )
}

createRoot(document.getElementById("root")).render(<App />);