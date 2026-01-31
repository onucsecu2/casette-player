import { createSystem, defaultConfig } from "@chakra-ui/react";

export const system = createSystem(defaultConfig, {
    theme: {
        tokens: {
            fonts: {
                heading: { value: "Poppins, sans-serif" },
                body: { value: "Poppins, sans-serif" },
            },
        },
        semanticTokens: {
            colors: {
                bg: {
                    primary: { value: "#f0f0f0" },
                    secondary: { value: "#1b1e24" },
                    elevated: { value: "#aec2df" },
                },
                text: {
                    primary: { value: "#aec2df" },
                    secondary: { value: "#6496e1" },
                    muted: { value: "#656c80" },
                },
                action: {
                    primary: {
                        value: "#273d7f",
                    },
                    primaryHover: {
                        value: "#243b7e"
                    },
                    secondary: { value: "#273d7f" },
                },
                border: {
                    subtle: { value: "#22242e" },
                },
            },
        },
    },

});

// bg.primary          // app background
// bg.secondary        // sidebar panel
// bg.elevated         // buttons / cards
//
// text.primary        // "All Cassettes"
// text.secondary      // "Recent Runs"
// text.muted          // icons / inactive items
//
// action.primary      // blue buttons
// action.primary.hover
// action.secondary
//
// border.subtle       // separators