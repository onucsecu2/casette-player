import React from "react";
import {
    Box,
    Button,
    HStack,
    Text,
    VStack,
} from "@chakra-ui/react";
import {
    StepsRoot,
    StepsList,
    StepsItem,
    StepsTrigger,
    StepsIndicator,
    StepsContent,
} from "@chakra-ui/react";
import { useNavigate, useSearchParams } from "react-router-dom";

const steps = [
    { value: "1", title: "Basic" },
    { value: "2", title: "Core" },
    { value: "3", title: "Arguments" },
    { value: "4", title: "Review" },
];

export default function CassetteBuilder() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const step = params.get("step") ?? "1";

    const setStep = (value) => {
        setParams({ step: value });
    };

    return (
        <Box flex="1" p="6">
            <VStack align="stretch" spacing="6">
                <Text fontSize="lg" fontWeight="bold">
                    Build Cassette
                </Text>

                <StepsRoot value={step} onValueChange={setStep}>
                    <StepsList>
                        {steps.map((s) => (
                            <StepsItem key={s.value} value={s.value}>
                                <StepsTrigger>
                                    <StepsIndicator />
                                    <Text>{s.title}</Text>
                                </StepsTrigger>
                            </StepsItem>
                        ))}
                    </StepsList>

                    <Box borderWidth="1px" p="4" minH="200px">
                        <StepsContent value="1">
                            <StepOne />
                        </StepsContent>

                        <StepsContent value="2">
                            <StepTwo />
                        </StepsContent>

                        <StepsContent value="3">
                            <StepThree />
                        </StepsContent>

                        <StepsContent value="4">
                            <StepFour />
                        </StepsContent>
                    </Box>
                </StepsRoot>

                <HStack justify="space-between">
                    <Button
                        variant="outline"
                        onClick={() => navigate("/")}
                    >
                        Cancel
                    </Button>

                    <HStack>
                        <Button
                            isDisabled={step === "1"}
                            onClick={() =>
                                setStep(String(Number(step) - 1))
                            }
                        >
                            Prev
                        </Button>

                        <Button
                            colorScheme="blue"
                            onClick={() =>
                                step === "4"
                                    ? navigate("/")
                                    : setStep(String(Number(step) + 1))
                            }
                        >
                            {step === "4" ? "Finish" : "Next"}
                        </Button>
                    </HStack>
                </HStack>
            </VStack>
        </Box>
    );
}


function StepOne() {
    return <Text>Step 1: Choose core language</Text>;
}

function StepTwo() {
    return <Text>Step 2: Configure environment</Text>;
}

function StepThree() {
    return <Text>Step 3: Add dependencies</Text>;
}

function StepFour() {
    return <Text>Step 4: Review & confirm</Text>;
}