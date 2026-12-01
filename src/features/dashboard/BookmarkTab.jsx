/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import {
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Button,
  IconButton,
  Tooltip,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { Link, FileCopy } from "@mui/icons-material";
import { parseISO, format, differenceInDays } from "date-fns";
// local imports
import axiosInstance from "../../app/apiAxios";
import { selectVisibleSpecies } from "../hab-species/habSpeciesSlice";
import {
  selectVisibleLayers,
  selectMaxMeanOption,
} from "../data-layers/dataLayersSlice";
import {
  selectActiveFeatues,
  selectMapBounds,
} from "../hab-map/habMapDataSlice";
import { selectAgreementOption } from "../agreement-filter/agreementFilterSlice";

const StyledListItem = styled(ListItem)({
  paddingLeft: 0,
});

const StyledDivider = styled(Divider)(({ theme }) => ({
  marginTop: theme.spacing(1),
  marginBottom: theme.spacing(1),
}));

// eslint-disable-next-line no-undef
const API_URL = import.meta.env.VITE_API_URL;

const defaultTooltipText = "Copy to Clipboard";

// the exact map corners are saved, but only a readable form is shown
function formatCorner([longitude, latitude]) {
  return `${longitude.toFixed(3)}, ${latitude.toFixed(3)}`;
}

export default function BookmarkTab() {
  const dateFilter = useSelector((state) => state.dateFilter);
  const visibleSpecies = useSelector(selectVisibleSpecies);
  const visibleLayers = useSelector(selectVisibleLayers);
  const showMaxMean = useSelector(selectMaxMeanOption);
  const agreement = useSelector(selectAgreementOption);
  const activeFeatures = useSelector(selectActiveFeatues);
  const { bboxSw, bboxNe } = useSelector(selectMapBounds);
  const habMapData = useSelector((state) => state.habMapData);
  const [bookmarks, setBookmarks] = useState([]);
  const [tooltipText, setTooltipText] = useState(defaultTooltipText);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null);
  // eslint-disable-next-line no-unused-vars
  const [isLoaded, setIsLoaded] = useState(false);
  const [useRelativeDateRange, setUseRelativeDateRange] = useState(false);

  const showDatacharts = activeFeatures.length ? "Yes" : "No";

  async function handleBookmarkCreate() {
    let relativeDateRange = null;

    if (useRelativeDateRange) {
      console.log("Using relative date range");
      relativeDateRange = differenceInDays(
        parseISO(dateFilter.endDate),
        parseISO(dateFilter.startDate)
      );
      console.log(relativeDateRange);
    }

    let params = {
      startDate: dateFilter.startDate,
      endDate: dateFilter.endDate,
      species: visibleSpecies.map((item) => item.id),
      dataLayers: visibleLayers.map((item) => item.id),
      latitude: Math.round(habMapData.latitude * 10000) / 10000,
      longitude: Math.round(habMapData.longitude * 10000) / 10000,
      zoom: Math.round(habMapData.zoom * 1000) / 1000,
      seasonal: dateFilter.seasonal.toString(),
      excludeMonthRange: dateFilter.excludeMonthRange.toString(),
      maxMean: showMaxMean,
      agreement: agreement,
      activeFeatures: activeFeatures,
      bboxSw: bboxSw,
      bboxNe: bboxNe,
      relativeDateRange: relativeDateRange,
    };

    console.log(params);
    try {
      let res = await axiosInstance.post("api/v1/core/map-bookmarks/", {
        ...params,
      });
      console.log(res.request.responseURL);
      let data = JSON.parse(res.request.response);
      console.log(data);
      const bookmark = {
        id: data.id,
        mapUrl: `${window.location.protocol}//${window.location.hostname}/bookmark/${data.id}/`,
        // the IFCB Bins the map view covers, from the API itself. The bookmark
        // id stands in for the date, species, agreement and bounding box
        // filters, so the link needs nothing else
        dataUrl: `${API_URL}api/v2/ifcb-bins/?bookmark=${data.id}`,
      };
      setBookmarks([bookmark, ...bookmarks]);
      setIsLoaded(true);
    } catch (error) {
      console.log(error.response);
      setIsLoaded(true);
      setError(error);
    }
  }

  function handleCopyUrl(text) {
    navigator.clipboard.writeText(text);
    setTooltipText("Copied!");
  }

  // one row of the saved bookmark list: the link, what it opens, and a button
  // to copy it
  function renderBookmarkLink(label, url) {
    return (
      <StyledListItem component="a" href={url} target="_blank">
        <ListItemText
          sx={{ color: (theme) => theme.palette.primary.main, pr: 4 }}
          primary={url}
          secondary={label}
          slotProps={{
            primary: { sx: { wordBreak: "break-all" } },
            secondary: { variant: "caption" },
          }}
        />
        <ListItemSecondaryAction>
          <Tooltip
            title={tooltipText}
            slotProps={{
              popper: { sx: { zIndex: 9999 } },
            }}
            onClose={() => setTooltipText(defaultTooltipText)}
          >
            <IconButton
              edge="end"
              aria-label={`copy ${label}`}
              onClick={(event) => {
                // the row itself is a link, so copying must not follow it
                event.preventDefault();
                handleCopyUrl(url);
              }}
            >
              <FileCopy />
            </IconButton>
          </Tooltip>
        </ListItemSecondaryAction>
      </StyledListItem>
    );
  }

  return (
    <>
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" display="block" gutterBottom>
          Bookmark Your Map
        </Typography>

        <Typography variant="body2" display="block" gutterBottom>
          If you want to save your current map settings, you can use this
          feature to create a unique bookmarkable link.
        </Typography>

        <Typography variant="body2" display="block" gutterBottom>
          Each bookmark also comes with an API link that returns the IFCB Bin
          data for that saved map view.
        </Typography>

        <StyledDivider />

        <Box sx={{ mt: 1, mb: 1, textAlign: "center" }}>
          {" "}
          <Button
            onClick={() => handleBookmarkCreate()}
            variant="contained"
            color="default"
            startIcon={<Link />}
          >
            Create Link
          </Button>
        </Box>

        {bookmarks?.length > 0 && (
          <div>
            <Typography variant="subtitle1" display="block">
              Saved Bookmarks
            </Typography>

            <List dense={true}>
              {bookmarks.map((bookmark) => (
                <React.Fragment key={bookmark.id}>
                  {renderBookmarkLink("Map view", bookmark.mapUrl)}
                  {renderBookmarkLink("IFCB Bin data (API)", bookmark.dataUrl)}
                </React.Fragment>
              ))}
            </List>
          </div>
        )}

        <FormControlLabel
          slotProps={{
            typography: { variant: "body2" },
          }}
          control={
            <Checkbox
              checked={useRelativeDateRange}
              onChange={(event) =>
                setUseRelativeDateRange(event.target.checked)
              }
              name="relativeDateRange"
              color="primary"
            />
          }
          label="Use date range relative to current day (ex: always show the most recent 30 days of data)"
        />
        <Typography variant="body2" display="block"></Typography>

        <StyledDivider />

        <Typography variant="subtitle1" display="block">
          Current Map Settings
        </Typography>

        <List>
          <StyledListItem>
            <Typography variant="body2" display="block">
              HAB Species:{" "}
              {visibleSpecies.map((item) => item.displayName).join(", ")}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Data Layers: {visibleLayers.map((item) => item.name).join(", ")}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Start Date:{" "}
              {useRelativeDateRange
                ? "Today"
                : format(parseISO(dateFilter.startDate), "yyyy-MM-dd")}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              End Date:{" "}
              {useRelativeDateRange
                ? differenceInDays(
                    parseISO(dateFilter.endDate),
                    parseISO(dateFilter.startDate)
                  ) + " days"
                : format(parseISO(dateFilter.endDate), "yyyy-MM-dd")}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Use Relative Date Range: {useRelativeDateRange.toString()}
            </Typography>
          </StyledListItem>

          <StyledListItem>
            <Typography variant="body2" display="block">
              Data Type:{" "}
              {showMaxMean.charAt(0).toUpperCase() + showMaxMean.slice(1)}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Classifier Agreement:{" "}
              {agreement.charAt(0).toUpperCase() + agreement.slice(1)}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Seasonal: {dateFilter.seasonal.toString()}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Exclude Months: {dateFilter.excludeMonthRange.toString()}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Map Zoom: {Math.round(habMapData.zoom * 1000) / 1000}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Latitude: {Math.round(habMapData.latitude * 10000) / 10000}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Longitude: {Math.round(habMapData.longitude * 10000) / 10000}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Map Bounds:{" "}
              {bboxSw && bboxNe
                ? `SW ${formatCorner(bboxSw)} / NE ${formatCorner(bboxNe)}`
                : "Not available"}
            </Typography>
          </StyledListItem>
          <StyledListItem>
            <Typography variant="body2" display="block">
              Show Data Charts: {showDatacharts}
            </Typography>
          </StyledListItem>
        </List>
      </Box>
    </>
  );
}
