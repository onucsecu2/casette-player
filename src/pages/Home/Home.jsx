import React from "react";
import {
    Box,
    Flex,
    Text,
    VStack,
    Button,
    Icon, Separator
} from "@chakra-ui/react";
import { IoGrid } from "react-icons/io5";
import { FaHistory, FaFileImport, FaPython } from "react-icons/fa";
import { GiGearHammer } from "react-icons/gi";


export default function Home() {
    return (
        <Flex minH="100vh">
            {/* Sidebar */}
            <Box
                w="220px"
                bg="bg.secondary"
                p="0"
            >
                <VStack align="stretch" spacing="1">
                    <SidebarItem icon={IoGrid} label="All Cassettes" />
                    <SidebarItem icon={FaHistory} label="Recent Runs" />
                    <SidebarItem icon={FaFileImport} label="Import Cassette" />
                    <Separator variant="solid" borderWidth="2px" borderColor="border.subtle" />
                    <SidebarItem icon={GiGearHammer} label="Create a new Cassette" />
                </VStack>
            </Box>

            {/* Main Content */}
            <Box flex="1" p="6" bg="bg.primary">
                <Text fontSize="2xl" fontWeight="bold">
                    Dashboard
                </Text>

                <Text mt="4">
                    Welcome to your dashboard content.
                </Text>
            </Box>
        </Flex>
    );
}

function SidebarItem({ icon, label }) {
    return (
        <Button
            justifyContent="flex-start"
            variant="ghost"
            color="text.muted"
            textStyle="xs"
            _hover={{ bg: "action.primaryHover", color: "text.secondary",}}
        >
            <Icon as={icon} boxSize={4}/>
            {label}
        </Button>
    );
}
