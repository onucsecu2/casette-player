import React from "react";
import {Box, Button, Icon, Separator, VStack} from "@chakra-ui/react";
import {IoGrid} from "react-icons/io5";
import {FaFileImport, FaHistory} from "react-icons/fa";
import {GiGearHammer} from "react-icons/gi";
import {useNavigate} from "react-router-dom";
import {invoke} from "@tauri-apps/api/core";
import {WebviewWindow} from "@tauri-apps/api/webviewWindow";
import {emitTo} from "@tauri-apps/api/event";
export default function Sidebar () {
    const navigate = useNavigate();

    return (
        <Box
            w="220px"
            bg="bg.secondary"
            p="0"
        >
            <VStack align="stretch" spacing="1">
                <SidebarItem icon={IoGrid} label="Home" func={() => navigate("/")}/>
                <SidebarItem icon={FaHistory} label="Recent Runs" />
                <SidebarItem icon={FaFileImport} label="Import Cassette" func={importCassette}/>
                <Separator variant="solid" borderWidth="2px" borderColor="border.subtle" />
                <SidebarItem icon={GiGearHammer} label="Create a new Cassette" />
            </VStack>
        </Box>
    )
};

function SidebarItem({ icon, label, func}) {
    return (
        <Button
            justifyContent="flex-start"
            variant="ghost"
            color="text.muted"
            textStyle="xs"
            _hover={{ bg: "action.primaryHover", color: "text.secondary",}}
            onClick={func}
        >
            <Icon as={icon} boxSize={4}/>
            {label}
        </Button>
    );
}

const importCassette = async () => {
    const path = await invoke("pick_file");
    if (!path) return;

    const meta = await invoke("import_cassette", { cassettePath: path });

    console.log(meta)
    const windowId = `cassette-${crypto.randomUUID()}`;

    const runtimeWindow = new WebviewWindow(windowId, {
        url: "/runtime.html",
        title: meta.manifest.name,
        width: 900,
        height: 700,
    });

    await runtimeWindow.once("tauri://created", () => {
        runtimeWindow.listen("runtime-ready", () => {
            emitTo(windowId, "load-cassette", meta);
        });
    });

};