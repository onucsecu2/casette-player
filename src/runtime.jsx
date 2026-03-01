import React, { useEffect, useState } from "react";
import {emit, listen} from "@tauri-apps/api/event";
import { createRoot } from "react-dom/client";
import {
    ChakraProvider,
    Box,
    Flex,
    Text,
    Input,
    Checkbox,
    Button,
    VStack,
    HStack, defaultConfig, createSystem,
} from "@chakra-ui/react";

const system = createSystem(defaultConfig);

function Runtime() {
    const [meta, setMeta] = useState(null);
    const [activeSection, setActiveSection] = useState(null);

    useEffect(() => {

        emit("runtime-ready");

        let unlisten;

        const setupListener = async () => {
            unlisten = await listen("load-cassette", (event) => {
                setMeta(event.payload);
                console.log(event.payload)
            });
        };

        setupListener();

        return () => {
            if (unlisten) {
                unlisten();
            }
        };
    }, []);

    if (!meta) return <div>Loading...</div>;

    const sections = Object.keys(meta.schema);
    const fields = meta.schema[sections[0]];

    return (
        <ChakraProvider value={system}>
            <Flex height="100vh" bg="gray.100">
                {/* Sidebar */}
                <Box
                    width="240px"
                    bg="gray.800"
                    color="white"
                    p={4}
                >
                    <Text fontSize="xl" fontWeight="bold" mb={6}>
                        {meta.manifest.name}
                    </Text>

                    <VStack align="stretch" spacing={2}>
                        {sections.map((section) => (
                            <Box
                                key={section}
                                px={3}
                                py={2}
                                borderRadius="md"
                                cursor="pointer"
                                bg={activeSection === section ? "blue.500" : "transparent"}
                                _hover={{ bg: "blue.600" }}
                                onClick={() => setActiveSection(section)}
                            >
                                {section}
                            </Box>
                        ))}
                    </VStack>
                </Box>

                {/* Main Content */}
                <Flex flex="1" direction="column" p={8}>
                    {/* Section Card */}
                    <Box
                        bg="white"
                        p={6}
                        borderRadius="lg"
                        boxShadow="md"
                    >
                        <VStack align="stretch" spacing={4}>
                            {Object.entries(fields).map(([fieldName, field]) => (
                                <Box key={fieldName}>
                                    {field.type === "checkbox" ? (
                                        <Checkbox>{field.label}</Checkbox>
                                    ) : (
                                        <>
                                            <Text mb={1}>{field.label}</Text>
                                            <Input placeholder={field.placeholder || ""} />
                                        </>
                                    )}
                                </Box>
                            ))}
                        </VStack>
                    </Box>
                </Flex>
            </Flex>
        </ChakraProvider>
    );
}

createRoot(document.getElementById("ext-root")).render(<Runtime />);