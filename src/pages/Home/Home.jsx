import React from "react";
import {
    Box,
    Flex,
    Text,
    VStack,
    Button,
    Icon
} from "@chakra-ui/react";
import { FiHome, FiUser, FiSettings } from "react-icons/fi";

export default function Home() {
    return (
        <Flex minH="100vh">
            {/* Sidebar */}
            <Box
                w="220px"
                bg="gray.800"
                color="white"
                p="5"
            >
                <Text fontSize="xl" fontWeight="bold" mb="8">
                    My App
                </Text>

                <VStack align="stretch" spacing="4">
                    <SidebarItem icon={FiHome} label="Home" />
                    <SidebarItem icon={FiUser} label="Profile" />
                    <SidebarItem icon={FiSettings} label="Settings" />
                </VStack>
            </Box>

            {/* Main Content */}
            <Box flex="1" p="6" bg="gray.100">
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
            leftIcon={<Icon as={icon} />}
            justifyContent="flex-start"
            variant="ghost"
            color="white"
            _hover={{ bg: "gray.700" }}
        >
            {label}
        </Button>
    );
}
