import React from "react";
import Box from "@mui/material/Box";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";

import HeaderDropdownMenu from "./HeaderDropdownMenu";
import logo from "../images/logo-habhub.png";

export default function Header() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* The bar is transparent and as tall as the logo, so it covers the top
          of the map. It passes pointer events through to the map, and the
          controls on it take back the clicks that are theirs */}
      <AppBar
        sx={{ boxShadow: "none", pointerEvents: "none" }}
        position="fixed"
        color="transparent"
      >
        <Toolbar>
          <Box sx={{ pointerEvents: "auto" }}>
            <HeaderDropdownMenu />
          </Box>
          <div>
            <img src={logo} alt="HABHub Logo" />
          </div>
        </Toolbar>
      </AppBar>
    </Box>
  );
}
