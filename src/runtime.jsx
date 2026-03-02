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
    const [activeSection, setActiveSection] = useState('General');

    useEffect(() => {

        emit("runtime-ready");

        let unlisten;

        const setupListener = async () => {
            unlisten = await listen("load-cassette", (event) => {
                setMeta(event.payload);
            });
        };

        setupListener();

        return () => {
            if (unlisten) {
                unlisten();
            }
        };
    }, []);

    useEffect(() => {
        if (meta?.schema) {
            const firstSection = Object.keys(meta.schema)[0];
            setActiveSection(firstSection);
        }
    }, [meta]);

    if (!meta) return <div>Loading...</div>;

    const sections = Object.keys(meta.schema);
    const fields = meta.schema?.[activeSection] ?? {};



    const isDisabled = (field) => {
        if (!field.depends) return false;
        return ![field.depends];
    };

    const renderField = (field) => {
        const disabled = isDisabled(field);

        switch (field.type) {
            case "string":
            case "file":
            case "directory":
                return (
                    <Input
                        type="text"
                        value={field.name || ""}
                        isDisabled={disabled}
                        isRequired={field.required}
                    />
                );

            case "number":
                return (
                    <Input
                        type="number"
                        value={field.name || ""}
                        isDisabled={disabled}
                        isRequired={field.required}
                    />
                );

            case "checkbox":
                return (
                    <Checkbox
                        isChecked={field.name || false}
                    >
                        {field.label}
                    </Checkbox>
                );

            default:
                return null;
        }
    };

    return (
        <ChakraProvider value={system}>
            <Flex height="100vh" bg="gray.100">
                {/* Sidebar */}
                <Box
                    width="240px"
                    bg="gray.800"
                    color="white"
                    py={4}
                >
                    <Text fontSize="xl" fontWeight="bold" mb={6} px={4}>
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
                                        <Text mb={1} fontWeight="medium">
                                            {field.label}
                                        </Text>
                                    {/*{renderField(field)}*/}
                                </Box>
                            ))}

                        </VStack>
                    </Box>
                </Flex>
            </Flex>
        </ChakraProvider>
    );
}

// const FormRenderer = ({ config, values, setValues }) => {
//     // Flatten category structure
//     const fields = Object.entries(config).flatMap(([sectionName, sectionFields]) =>
//         Object.entries(sectionFields).map(([fieldName, field]) => ({
//             ...field,
//             name: fieldName,
//             section: sectionName,
//         }))
//     );
//
//     const isDisabled = (field) => {
//         if (!field.depends) return false;
//         return !values[field.depends];
//     };
//
//     const renderField = (field) => {
//         const disabled = isDisabled(field);
//
//         switch (field.type) {
//             case "string":
//             case "file":
//             case "directory":
//                 return (
//                     <Input
//                         type="text"
//                         value={values[field.name] || ""}
//                         onChange={(e) =>
//                             setValues({ ...values, [field.name]: e.target.value })
//                         }
//                         isDisabled={disabled}
//                         isRequired={field.required}
//                     />
//                 );
//
//             case "number":
//                 return (
//                     <Input
//                         type="number"
//                         value={values[field.name] || ""}
//                         onChange={(e) =>
//                             setValues({ ...values, [field.name]: e.target.value })
//                         }
//                         isDisabled={disabled}
//                         isRequired={field.required}
//                     />
//                 );
//
//             case "checkbox":
//                 return (
//                     <Checkbox
//                         isChecked={values[field.name] || false}
//                         onChange={(e) =>
//                             setValues({ ...values, [field.name]: e.target.checked })
//                         }
//                     >
//                         {field.label}
//                     </Checkbox>
//                 );
//
//             default:
//                 return null;
//         }
//     };
//
//     return (
//         <VStack align="stretch" spacing={6}>
//             {Object.entries(config).map(([sectionName, sectionFields]) => (
//                 <Box key={sectionName}>
//                     <Text fontSize="lg" fontWeight="bold" mb={3}>
//                         {sectionName}
//                     </Text>
//
//                     <VStack align="stretch" spacing={4}>
//                         {Object.entries(sectionFields).map(([fieldName, field]) => {
//                             const disabled = isDisabled(field);
//
//                             return (
//                                 <Box key={fieldName}>
//                                     {field.type !== "checkbox" && (
//                                         <Text mb={1} fontWeight="medium">
//                                             {field.label}
//                                             {field.required && " *"}
//                                         </Text>
//                                     )}
//
//                                     {renderField({ ...field, name: fieldName })}
//
//                                     {disabled && (
//                                         <Text fontSize="xs" color="gray.500" mt={1}>
//                                             Requires "{field.depends}" to be enabled
//                                         </Text>
//                                     )}
//                                 </Box>
//                             );
//                         })}
//                     </VStack>
//                 </Box>
//             ))}
//         </VStack>
//     );
// };

// export default FormRenderer;

createRoot(document.getElementById("ext-root")).render(<Runtime />);
