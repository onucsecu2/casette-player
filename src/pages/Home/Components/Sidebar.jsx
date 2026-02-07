import React from "react";
import {Box, Button, Icon, Separator, VStack} from "@chakra-ui/react";
import {IoGrid} from "react-icons/io5";
import {FaFileImport, FaHistory} from "react-icons/fa";
import {GiGearHammer} from "react-icons/gi";
export default function Sidebar () {
    return (
        <Box
            w="220px"
            bg="bg.secondary"
            p="0"
        >
            <VStack align="stretch" spacing="1">
                <SidebarItem icon={IoGrid} label="Home" />
                <SidebarItem icon={FaHistory} label="Recent Runs" />
                <SidebarItem icon={FaFileImport} label="Import Cassette" />
                <Separator variant="solid" borderWidth="2px" borderColor="border.subtle" />
                <SidebarItem icon={GiGearHammer} label="Create a new Cassette" />
            </VStack>
        </Box>
    )
};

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