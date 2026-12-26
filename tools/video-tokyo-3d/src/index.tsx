import React from "react";
import { Composition, registerRoot } from "remotion";
import { FPS, TOTAL_FRAMES, Tokyo } from "./Tokyo";

registerRoot(() => <Composition id="Tokyo" component={Tokyo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />);
