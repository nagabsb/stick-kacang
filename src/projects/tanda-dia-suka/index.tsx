import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, TandaSukaFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="tanda-dia-suka-FILM"
    component={TandaSukaFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
