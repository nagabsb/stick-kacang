import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, LikeJamFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="like-jam-2-pagi-FILM"
    component={LikeJamFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
