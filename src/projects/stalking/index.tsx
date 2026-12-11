import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, StalkingFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="stalking-FILM"
    component={StalkingFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
