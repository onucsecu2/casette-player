import React from "react";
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
    const [argumentsList, setArgumentsList] = useState([]);

    const [appName, setAppName] = useState("");
    const [githubUrl, setGithubUrl] = useState("");
    const [version, setVersion] = useState("1.0.0");
    const [os, setOs] = useState(null);
    const [archList, setArchList] = useState([]);

    const checkbox = useCheckbox()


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
    const addArgument = () => {
        setArgumentsList(prev => [
            ...prev,
            {
                id: crypto.randomUUID(),
                name: "",
                value: "",
                type: "",
                require: false
            }
        ])
    }

    const updateArgument = (id, field, value) => {
        setArgumentsList(prev =>
            prev.map(arg =>
                arg.id === id ? { ...arg, [field]: value } : arg
            )
        )
    }

    const removeArgument = (id) => {
        setArgumentsList(prev => prev.filter(arg => arg.id !== id))
    }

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
                                <Field.Root>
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
                                <Fieldset.Root>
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
                        </Steps.Content>
                        <Steps.Content key={2} index={2}>
                            <VStack align="stretch" spacing={4}>

                                <Button size="sm" colorScheme="blue" onClick={addArgument}>
                                    + Add Argument
                                </Button>

                                {argumentsList.map((arg) => (
                                    <Box
                                        key={arg.id}
                                        borderWidth="1px"
                                        borderRadius="md"
                                        p={4}
                                    >
                                        <HStack align="start" spacing={4}>

                                            {/* Argument Name */}
                                            <Field.Root required>
                                                <Field.Label>Argument Name</Field.Label>
                                                <Input
                                                    placeholder="Enter argument name"
                                                    value={arg.name}
                                                    onChange={(e) =>
                                                        updateArgument(arg.id, "name", e.target.value)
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
                                                        updateArgument(arg.id, "value", e.target.value)
                                                    }
                                                />
                                            </Field.Root>
                                            {/* Argument Type */}
                                            <Select.Root
                                                collection={argumentTypes}
                                                value={arg.type ? [arg.type] : []}
                                                onValueChange={(e) =>
                                                    updateArgument(arg.id, "type", e.value[0])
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
                                                                <Select.Item
                                                                    key={type.value}
                                                                    item={type}
                                                                >
                                                                    {type.label}
                                                                    <Select.ItemIndicator />
                                                                </Select.Item>
                                                            ))}
                                                        </Select.Content>
                                                    </Select.Positioner>
                                                </Portal>
                                            </Select.Root>
                                            {/* Required Checkbox */}
                                            <Checkbox.Root
                                                onCheckedChange={(e) =>updateArgument(arg.id, "require", e.checked)}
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
                                                onClick={() => removeArgument(arg.id)}
                                            >
                                                Remove
                                            </Button>

                                        </HStack>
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

                                {/* Arguments */}
                                <Box borderWidth="1px" borderRadius="md" p={4}>
                                    <Text fontWeight="semi-bold" mb={3}>Arguments</Text>

                                    {argumentsList.length === 0 ? (
                                        <Text fontSize="sm">No arguments defined</Text>
                                    ) : (
                                        <VStack align="stretch" spacing={3}>
                                            {argumentsList.map((arg) => (
                                                <Box
                                                    key={arg.id}
                                                    borderWidth="1px"
                                                    borderRadius="md"
                                                    p={3}
                                                >
                                                    <HStack justify="space-between">
                                                        <Text fontWeight="medium">
                                                            {arg.name || "Unnamed Argument"}
                                                        </Text>
                                                        <Text fontWeight="medium">
                                                            {arg.value || "Unnamed Argument"}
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

                            </VStack>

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