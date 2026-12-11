import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, MujiMakasihFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="muji-makasih-obrolan-mati-FILM"
    component={MujiMakasihFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
