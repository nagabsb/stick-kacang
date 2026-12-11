import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, MujiFinalFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="muji-makasih-final-FILM"
    component={MujiFinalFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
