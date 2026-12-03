import React, { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Box, Chip, Tooltip } from "@mui/material";
import { Link, FileCopy, Check } from "@mui/icons-material";
// local
import { bookmarkDataUrl } from "./bookmarkUrls";

// how long the copy button stays ticked after a copy
const COPIED_MESSAGE_MS = 2000;

// the app bar is as tall as the 400x130 logo it holds, so this clears it
const HEADER_HEIGHT = 130;

// Someone opening a bookmark link sees a map, with no way to get at the data
// behind it. This offers the same API call the Bookmark tab hands out when the
// bookmark is created. It only appears on a bookmarked map
export default function BookmarkApiChip({ top = HEADER_HEIGHT }) {
  const { bookmarkId } = useParams();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(null);

  useEffect(() => {
    // the chip can be unmounted while the tick is still showing
    return () => clearTimeout(copiedTimer.current);
  }, []);

  if (!bookmarkId) {
    return null;
  }

  const dataUrl = bookmarkDataUrl(bookmarkId);

  async function handleCopy(event) {
    // the chip itself is a link, so copying must not open it as well
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(dataUrl);
      setCopied(true);
      clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(
        () => setCopied(false),
        COPIED_MESSAGE_MS
      );
    } catch (error) {
      // the clipboard is blocked on an insecure origin, and in a browser that
      // withholds permission. The link itself still works
      console.log(error);
    }
  }

  return (
    <Box
      sx={{
        width: "100%",
        position: "absolute",
        top: top,
        py: 1,
        // lines the chip up with the menu button and logo above it, which
        // start at the Toolbar gutter
        px: { xs: 2, sm: 3 },
        display: "flex",
        justifyContent: "flex-start",
        alignItems: "center",
        // the app bar is transparent but still covers the top of the map, so
        // anything meant to be clicked up here has to sit above it
        zIndex: (theme) => theme.zIndex.appBar + 1,
        // ...and this strip spans the whole width, so it must not swallow the
        // clicks that belong to the header or the map around the chip
        pointerEvents: "none",
      }}
    >
      <Tooltip
        title={copied ? "Copied!" : dataUrl}
        // the chip has its own visible label, so the URL describes it rather
        // than replacing it for screen readers
        describeChild
        slotProps={{ popper: { sx: { zIndex: 9999 } } }}
      >
        <Chip
          color="primary"
          icon={<Link />}
          label="IFCB Bin Data API"
          clickable
          component="a"
          href={dataUrl}
          target="_blank"
          rel="noopener noreferrer"
          // the Chip delete slot is the copy button here: clicking the rest of
          // the chip opens the API call, this copies it instead
          onDelete={handleCopy}
          deleteIcon={
            copied ? (
              <Check fontSize="small" aria-label="link copied" />
            ) : (
              <FileCopy
                fontSize="small"
                role="button"
                aria-label="copy API link"
              />
            )
          }
          sx={{
            pointerEvents: "auto",
            "& .MuiChip-deleteIcon": {
              fontSize: 16,
              // the delete slot is styled to read as secondary, this is a
              // button of its own and needs the same contrast as the label
              color: "inherit",
              opacity: 0.85,
              "&:hover": { color: "inherit", opacity: 1 },
            },
          }}
        />
      </Tooltip>
    </Box>
  );
}
