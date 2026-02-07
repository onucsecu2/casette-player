import React from "react";
import { Box, VStack, HStack, Text, Separator, Button, GridItem, Grid} from "@chakra-ui/react";
import { CiImport } from "react-icons/ci";
import { GiGearHammer } from "react-icons/gi";
import {useNavigate} from "react-router-dom";

export default function MainContent() {
    const navigate = useNavigate();
    return (
        <Box flex="1" p="4" bg="bg.primary">
            <VStack align="stretch" spacing="1">
                <Box position="relative" h="1/3" p="2" borderWidth="1px">
                    <Text textStyle="md" fontWeight="bold">Cassette Builder</Text>
                    <Separator variant="solid" borderWidth="1zpx" borderColor="border.subtle" />
                    <HStack pt="2" justifyContent="center" alignItems="center" >
                        <Button size="xs" rounded="lg">
                            <CiImport />
                            Import Cassette
                        </Button>
                        <Button size="xs" rounded="lg" onClick={() => navigate("/build")}>
                            <GiGearHammer />
                            Build Cassette
                        </Button>

                    </HStack>
                </Box>
                <Box position="relative" h="2/3" p="2" borderWidth="1px">
                    <Grid templateColumns="repeat(3, 1fr)" gap="5">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((item, index) => (
                            <GridItem key={item}>
                                <CassetteItem title={`Item ${item}`} index={index} />
                            </GridItem>
                        ))}
                    </Grid>
                </Box>
            </VStack>
        </Box>
    );
}

function CassetteItem({title, index}) {
    const color = getRandomCassetteColor(index);
    return (
        <Box
            bg={color.bg}
            borderRadius="md"
            boxShadow="md"
            overflow="hidden"
            borderWidth="1px">
            {/* Header strip */}
            <Box
                bg={color.header}
                px="3"
                py="1"
                borderBottomWidth="1px">
                <Text fontSize="sm" fontWeight="bold">
                    {title}
                </Text>
            </Box>
                    <HStack
                        px="3"
                        py="2"
                        spacing="3"
                        justify="space-between"
                        align="center">
                        <Box>
                            <Text fontSize="xs">Core: Python</Text>
                            <Text fontSize="xs" opacity={0.8}>
                                Last run: 2h ago
                            </Text>
                        </Box>

                        <Button
                            size="xs"
                            colorScheme="blue"
                            variant="solid"
                            borderRadius="md"
                        >
                            Run
                        </Button>
                    </HStack>
        </Box>
    );
}

const cassetteColors = [
    { bg: "yellow.300", header: "yellow.400" },
    { bg: "blue.300", header: "blue.400" },
    { bg: "green.300", header: "green.400" },
    { bg: "purple.300", header: "purple.400" },
    { bg: "pink.300", header: "pink.400" },
    { bg: "teal.300", header: "teal.400" },
];

function getRandomCassetteColor(seed) {
    const index = seed % cassetteColors.length;
    return cassetteColors[index];
}