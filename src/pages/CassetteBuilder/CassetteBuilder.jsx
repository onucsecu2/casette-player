import React, {useMemo} from "react";
import {
    RadioGroup,
    Box,
    Button,
    HStack,
    Text,
    VStack, Stack, useCheckbox,
} from "@chakra-ui/react";
import { Field, Input } from "@chakra-ui/react"
import { Portal, Select, createListCollection } from "@chakra-ui/react"
import { ButtonGroup, Steps } from "@chakra-ui/react"
import { invoke } from "@tauri-apps/api/core";
import { useState } from "react";
import { Checkbox, CheckboxGroup, Fieldset, For } from "@chakra-ui/react"


const steps = [
    {
        title: "Basic",
        description: "Step 1 Basic",
    },
    {
        title: "Core",
        description: "Step 2 Core",
    },
    {
        title: "Arguments",
        description: "Step 3 Arguments",
    },
    {
        title: "Review",
        description: "Step 4 Review",
    },
    {
        title: "Build",
        description: "Step 5 Build",
    },
]

const argumentTypes = createListCollection({
    items: [
        { label: "File", value: "file" },
        { label: "String", value: "string" },
        { label: "Number", value: "number" },
        { label: "Float", value: "float" },
        { label: "Boolean", value: "boolean" },
        { label: "Checkbox", value: "checkbox" },
        { label: "Select Directory", value: "directory" },
    ]
})
export default function CassetteBuilder() {
    const [mainFilePath, setMainFilePath] = useState(null);


    const [editingSectionId, setEditingSectionId] = useState(null);

    const [appName, setAppName] = useState("");
    const [githubUrl, setGithubUrl] = useState("");
    const [version, setVersion] = useState("1.0.0");
    const [os, setOs] = useState(null);
    const [archList, setArchList] = useState([]);

    const [outputFile, setOutputFile] = useState(null);
    const [isBuilding, setIsBuilding] = useState(false);

    const pickFile = async (type) => {
        const path = await invoke("pick_file");
        if (!path) return;
        switch (type) {
            case PATH_TYPE.MAIN_EXEC:
                setMainFilePath(path);
                break;
            default:
                break;
        }
    };

    const makeArg = () => ({
        id: crypto.randomUUID(),
        name: "",
        label: "",
        value: "",
        type: "",
        depends: null,
        require: false,
    });

    const makeSection = (name) => ({
        id: crypto.randomUUID(),
        name,
        args: [],
    });

    const [sections, setSections] = useState([
        makeSection("General"),
    ]);

    const addSection = () => {
        setSections((prev) => {
            // count non-General sections to name Section 2, 3, 4...
            const extraCount = prev.filter((s) => s.name !== "General").length;
            const nextName = `Section ${extraCount + 2}`; // Section 2 first
            return [...prev, makeSection(nextName)];
        });
    };

    const removeSection = (sectionId) => {
        setSections((prev) => prev.filter((s) => s.id !== sectionId));
    };
    const updateSectionName = (sectionId, name) => {
        setSections((prev) =>
            prev.map((s) => (s.id === sectionId ? { ...s, name } : s))
        );
    };

    const addArgumentToSection = (sectionId) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId ? { ...s, args: [...s.args, makeArg()] } : s
            )
        );
    };

    const updateArgumentInSection = (sectionId, argId, field, value) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id !== sectionId
                    ? s
                    : {
                        ...s,
                        args: s.args.map((a) =>
                            a.id === argId ? { ...a, [field]: value } : a
                        ),
                    }
            )
        );
    };

    const removeArgumentFromSection = (sectionId, argId) => {
        setSections((prev) =>
            prev.map((s) =>
                s.id === sectionId ? { ...s, args: s.args.filter((a) => a.id !== argId) } : s
            )
        );
    };

    const allArguments = useMemo(() => {
        return sections.flatMap((section) =>
            section.args.map((arg) => ({
                label: `${section.name} → ${arg.name || "Unnamed"}`, // UI display
                value: arg.id,        // keep UUID for selection
                name: arg.name,       // 🔥 store real name here
            }))
        );
    }, [sections]);

    const getDependencyOptions = (currentArgId) => {
        return allArguments.filter((arg) => arg.value !== currentArgId);
    };

    const buildCassette = async () => {
        if (!appName || !mainFilePath) {
            alert("App name and executable are required");
            return;
        }

        try {
            setIsBuilding(true);

            const resultPath = await invoke("build_cassette", {
                payload: {
                    appName,
                    version,
                    githubUrl,
                    os,
                    archList,
                    mainFilePath,
                    sections,
                },
            });

            setOutputFile(resultPath);
        } catch (err) {
            console.error(err);
            alert("Failed to build cassette");
        } finally {
            setIsBuilding(false);
        }
    };

    return (
        <Box flex="1" p="6">
            <VStack align="stretch" spacing="6">
                <Text fontSize="lg" fontWeight="bold">
                    Build Cassette
                </Text>

                <Steps.Root defaultStep={0} count={steps.length}>
                    <Steps.List>
                        {steps.map((step, index) => (
                            <Steps.Item key={index} index={index} title={step.title}>
                                <Steps.Indicator />
                                <Steps.Title>{step.title}</Steps.Title>
                                <Steps.Separator />
                            </Steps.Item>
                        ))}
                    </Steps.List>
                    <Box borderWidth="1px" p="4" minH="200px">
                        <Steps.Content key={0} index={0}>
                            <VStack spacing={4} align="stretch" maxW="420px">

                                {/* App Name */}
                                <Field.Root required>
                                    <Field.Label>
                                        App Name <Field.RequiredIndicator />
                                    </Field.Label>
                                    <Input
                                        placeholder="Enter your Application Name"
                                        value={appName}
                                        onChange={(e) => setAppName(e.target.value)}
                                    />
                                </Field.Root>

                                {/* GitHub Repo URL */}
                                <Field.Root>
                                    <Field.Label>GitHub Repository URL</Field.Label>
                                    <Input
                                        placeholder="https://github.com/user/repo"
                                        value={githubUrl}
                                        onChange={(e) => setGithubUrl(e.target.value)}
                                    />
                                </Field.Root>

                                {/* Version */}
                                <Field.Root required>
                                    <Field.Label>
                                        Version <Field.RequiredIndicator />
                                    </Field.Label>
                                    <Input
                                        placeholder="1.0.0"
                                        value={version}
                                        onChange={(e) => setVersion(e.target.value)}
                                    />
                                </Field.Root>

                                {/* Platform OS */}
                                <Field.Root required>
                                    <Field.Label>Supported OS</Field.Label>

                                    <RadioGroup.Root
                                        value={os}
                                        onValueChange={(e) => setOs(e.value)}
                                    >
                                        <HStack>
                                            <RadioGroup.Item value="macos">
                                                <RadioGroup.ItemHiddenInput />
                                                <RadioGroup.ItemControl />
                                                <RadioGroup.ItemText>macOS</RadioGroup.ItemText>
                                            </RadioGroup.Item>

                                            <RadioGroup.Item value="windows">
                                                <RadioGroup.ItemHiddenInput />
                                                <RadioGroup.ItemControl />
                                                <RadioGroup.ItemText>Windows</RadioGroup.ItemText>
                                            </RadioGroup.Item>

                                            <RadioGroup.Item value="linux">
                                                <RadioGroup.ItemHiddenInput />
                                                <RadioGroup.ItemControl />
                                                <RadioGroup.ItemText>Linux</RadioGroup.ItemText>
                                            </RadioGroup.Item>
                                        </HStack>
                                    </RadioGroup.Root>
                                </Field.Root>

                                {/* Architecture */}
                                <Fieldset.Root required>
                                    <CheckboxGroup name="architecture"
                                                   onValueChange={(e) => setArchList(e)}>
                                        <Fieldset.Legend fontSize="sm" mb="2">
                                            Select Architecture
                                        </Fieldset.Legend>
                                        <Fieldset.Content>
                                            <For each={["x64", "arm64"]}>
                                                {(value) => (
                                                    <Checkbox.Root key={value} value={value}>
                                                        <Checkbox.HiddenInput />
                                                        <Checkbox.Control />
                                                        <Checkbox.Label>{value}</Checkbox.Label>
                                                    </Checkbox.Root>
                                                )}
                                            </For>
                                        </Fieldset.Content>
                                    </CheckboxGroup>
                                </Fieldset.Root>
                            </VStack>
                        </Steps.Content>
                        <Steps.Content key={1} index={1}>
                            <Field.Root required>
                                <Field.Label>Executable File</Field.Label>
                            <VStack align="start" spacing={3}>
                                <Button onClick={() => pickFile(PATH_TYPE.MAIN_EXEC)}>
                                    {mainFilePath ? "Change" : "Select Executables"}
                                </Button>

                                {mainFilePath && (
                                    <>
                                        <Text fontSize="sm">
                                            <strong>Path:</strong> {mainFilePath}
                                        </Text>
                                    </>
                                )}
                            </VStack>
                            </Field.Root>
                        </Steps.Content>
                        <Steps.Content key={2} index={2}>
                            <VStack align="stretch" spacing={4}>
                                {/* Add Section button */}
                                <Button size="sm" variant="outline" onClick={addSection}>
                                    + Add Section
                                </Button>

                                {sections.map((section) => (
                                    <Box key={section.id} borderWidth="1px" borderRadius="md" p={4}>
                                        {/* Section Header */}
                                        <HStack justify="space-between" mb={3}>
                                            {editingSectionId === section.id ? (
                                                <Input
                                                    value={section.name}
                                                    autoFocus
                                                    onChange={(e) => updateSectionName(section.id, e.target.value)}
                                                    onBlur={() => setEditingSectionId(null)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter" || e.key === "Escape") {
                                                            setEditingSectionId(null);
                                                        }
                                                    }}
                                                    maxW="320px"
                                                />
                                            ) : (
                                                <Text
                                                    fontSize="md"
                                                    fontWeight="bold"
                                                    cursor="pointer"
                                                    onClick={() => setEditingSectionId(section.id)}
                                                >
                                                    {section.name}
                                                </Text>
                                            )}
                                            {/* Remove section (not for General) */}
                                            {section.name !== "General" && (
                                                <Button
                                                    size="xs"
                                                    colorScheme="red"
                                                    variant="ghost"
                                                    onClick={() => removeSection(section.id)}
                                                >
                                                    Remove Section
                                                </Button>
                                            )}

                                            {/* Add Argument (for this section) */}
                                            <Button size="sm" onClick={() => addArgumentToSection(section.id)}>
                                                + Add Argument
                                            </Button>
                                        </HStack>

                                        {/* Arguments inside section */}
                                        {section.args.length === 0 ? (
                                            <Text fontSize="sm" color="gray.500">
                                                No arguments in this section
                                            </Text>
                                        ) : (
                                            <VStack align="stretch" spacing={4}>
                                                {section.args.map((arg) => (
                                                    <Box key={arg.id} borderWidth="1px" borderRadius="md" p={4}>
                                                        <HStack align="start" spacing={4}>
                                                            {/* Argument Name */}
                                                            <Field.Root required>
                                                                <Field.Label>Argument Name</Field.Label>
                                                                <Input
                                                                    placeholder="Enter argument name"
                                                                    value={arg.name}
                                                                    onChange={(e) =>
                                                                        updateArgumentInSection(section.id, arg.id, "name", e.target.value)
                                                                    }
                                                                />
                                                            </Field.Root>

                                                            {/* Argument Label */}
                                                            <Field.Root required>
                                                                <Field.Label>Argument Label</Field.Label>
                                                                <Input
                                                                    placeholder="Enter argument Label"
                                                                    value={arg.label}
                                                                    onChange={(e) =>
                                                                        updateArgumentInSection(section.id, arg.id, "label", e.target.value)
                                                                    }
                                                                />
                                                            </Field.Root>

                                                            {/* Argument */}
                                                            <Field.Root required>
                                                                <Field.Label>Argument</Field.Label>
                                                                <Input
                                                                    placeholder="Enter argument"
                                                                    value={arg.value}
                                                                    onChange={(e) =>
                                                                        updateArgumentInSection(section.id, arg.id, "value", e.target.value)
                                                                    }
                                                                />
                                                            </Field.Root>

                                                            {/* Argument Depend */}
                                                            <Select.Root
                                                                collection={createListCollection({
                                                                    items: getDependencyOptions(arg.id),
                                                                })}
                                                                value={arg.depends ? [arg.depends] : []}
                                                                onValueChange={(e) => {
                                                                    const selectedId = e.value[0]

                                                                    const selectedArg = allArguments.find(a => a.value === selectedId)

                                                                    if (!selectedArg) return

                                                                    updateArgumentInSection(section.id, arg.id, "depends", selectedArg.name)
                                                                }}
                                                                width="220px"
                                                            >
                                                                <Select.HiddenSelect />
                                                                <Select.Label>Depends On</Select.Label>

                                                                <Select.Control>
                                                                    <Select.Trigger>
                                                                        <Select.ValueText placeholder="Select dependency" />
                                                                    </Select.Trigger>
                                                                    <Select.IndicatorGroup>
                                                                        <Select.Indicator />
                                                                    </Select.IndicatorGroup>
                                                                </Select.Control>

                                                                <Portal>
                                                                    <Select.Positioner>
                                                                        <Select.Content>
                                                                            {getDependencyOptions(arg.id).map((item) => (
                                                                                <Select.Item key={item.value} item={item}>
                                                                                    {item.label}
                                                                                    <Select.ItemIndicator />
                                                                                </Select.Item>
                                                                            ))}
                                                                        </Select.Content>
                                                                    </Select.Positioner>
                                                                </Portal>
                                                            </Select.Root>

                                                            {/* Argument Type */}
                                                            <Select.Root
                                                                collection={argumentTypes}
                                                                value={arg.type ? [arg.type] : []}
                                                                onValueChange={(e) =>
                                                                    updateArgumentInSection(section.id, arg.id, "type", e.value[0])
                                                                }
                                                                width="220px"
                                                            >
                                                                <Select.HiddenSelect />
                                                                <Select.Label>Type</Select.Label>
                                                                <Select.Control>
                                                                    <Select.Trigger>
                                                                        <Select.ValueText placeholder="Select type" />
                                                                    </Select.Trigger>
                                                                    <Select.IndicatorGroup>
                                                                        <Select.Indicator />
                                                                    </Select.IndicatorGroup>
                                                                </Select.Control>

                                                                <Portal>
                                                                    <Select.Positioner>
                                                                        <Select.Content>
                                                                            {argumentTypes.items.map((type) => (
                                                                                <Select.Item key={type.value} item={type}>
                                                                                    {type.label}
                                                                                    <Select.ItemIndicator />
                                                                                </Select.Item>
                                                                            ))}
                                                                        </Select.Content>
                                                                    </Select.Positioner>
                                                                </Portal>
                                                            </Select.Root>

                                                            {/* Required Checkbox (controlled) */}
                                                            <Checkbox.Root
                                                                checked={!!arg.require}
                                                                onCheckedChange={(e) =>
                                                                    updateArgumentInSection(section.id, arg.id, "require", !!e.checked)
                                                                }
                                                            >
                                                                <Checkbox.HiddenInput />
                                                                <Checkbox.Control />
                                                                <Checkbox.Label>Required</Checkbox.Label>
                                                            </Checkbox.Root>

                                                            {/* Remove Button */}
                                                            <Button
                                                                size="xs"
                                                                colorScheme="red"
                                                                variant="ghost"
                                                                mt="6"
                                                                onClick={() => removeArgumentFromSection(section.id, arg.id)}
                                                            >
                                                                Remove
                                                            </Button>
                                                        </HStack>
                                                    </Box>
                                                ))}
                                            </VStack>
                                        )}
                                    </Box>
                                ))}
                            </VStack>
                        </Steps.Content>
                        <Steps.Content key={3} index={3}>
                            <VStack align="stretch" spacing={6}>

                                <Text fontSize="lg" fontWeight="bold">
                                    Review Configuration
                                </Text>

                                {/* Basic Info */}
                                <Box borderWidth="1px" borderRadius="md" p={4}>
                                    <Text fontWeight="semi-bold" mb={3}>Basic Information</Text>

                                    <VStack align="start" spacing={2}>
                                        <Text><strong>App Name:</strong> {appName || "—"}</Text>
                                        <Text><strong>Version:</strong> {version || "—"}</Text>
                                        <Text><strong>Github:</strong> {githubUrl || "—"}</Text>
                                        <Text><strong>OS:</strong> {os || "—"}</Text>
                                        <Text><strong>Architecture:</strong>{archList.length ? archList.join(" ") : "—"}</Text>
                                    </VStack>
                                </Box>

                                {/* Arguments (Section-wise) */}
                                <Box borderWidth="1px" borderRadius="md" p={4}>
                                    <Text fontWeight="semi-bold" mb={3}>
                                        Arguments
                                    </Text>

                                    {sections.every((s) => s.args.length === 0) ? (
                                        <Text fontSize="sm">No arguments defined</Text>
                                    ) : (
                                        <VStack align="stretch" spacing={4}>
                                            {sections.map((section) => (
                                                <Box key={section.id} borderWidth="1px" borderRadius="md" p={3}>
                                                    {/* Section Title */}
                                                    <Text fontWeight="bold" mb={2}>
                                                        {section.name}
                                                    </Text>

                                                    {section.args.length === 0 ? (
                                                        <Text fontSize="sm" color="gray.500">
                                                            No arguments in this section
                                                        </Text>
                                                    ) : (
                                                        <VStack align="stretch" spacing={2}>
                                                            {section.args.map((arg) => (
                                                                <Box
                                                                    key={arg.id}
                                                                    borderWidth="1px"
                                                                    borderRadius="md"
                                                                    p={2}
                                                                >
                                                                    <HStack justify="space-between" wrap="wrap" gap={3}>
                                                                        <Text fontWeight="medium">
                                                                            {arg.name || "Unnamed Argument"}
                                                                        </Text>

                                                                        <Text fontWeight="medium">
                                                                            {arg.label || "Unnamed Argument"}
                                                                        </Text>

                                                                        <Text fontWeight="medium">
                                                                            {arg.value || "—"}
                                                                        </Text>

                                                                        <Text fontSize="sm" color="gray.500">
                                                                            {arg.depends || "No Dependency"}
                                                                        </Text>

                                                                        <Text fontSize="sm" color="gray.500">
                                                                            {arg.type || "No Type"}
                                                                        </Text>

                                                                        <Text fontWeight="medium">
                                                                            {arg.require ? "Required" : "Optional"}
                                                                        </Text>
                                                                    </HStack>
                                                                </Box>
                                                            ))}
                                                        </VStack>
                                                    )}
                                                </Box>
                                            ))}
                                        </VStack>
                                    )}
                                </Box>

                            </VStack>
                        </Steps.Content>
                        <Steps.Content key={4} index={4}>
                            <Field.Root required>
                                <Field.Label>Build Cassette</Field.Label>

                                <VStack align="start" spacing={3}>
                                    <Button
                                        colorScheme="blue"
                                        onClick={() => buildCassette()}
                                        isLoading={isBuilding}
                                    >
                                        Build
                                    </Button>

                                    {outputFile && (
                                        <Text fontSize="sm">
                                            <strong>Output:</strong> {outputFile}
                                        </Text>
                                    )}
                                </VStack>
                            </Field.Root>
                        </Steps.Content>
                    </Box>
                    <Steps.CompletedContent>All steps are complete!</Steps.CompletedContent>
                    <ButtonGroup size="sm" variant="outline">
                        <Steps.PrevTrigger asChild>
                            <Button>Prev</Button>
                        </Steps.PrevTrigger>
                        <Steps.NextTrigger asChild>
                            <Button>Next</Button>
                        </Steps.NextTrigger>
                    </ButtonGroup>
                </Steps.Root>

            </VStack>
        </Box>
    );
}


export const PATH_TYPE = Object.freeze({
    MAIN_EXEC: "MAIN_EXECUTABLE_FILE"
});