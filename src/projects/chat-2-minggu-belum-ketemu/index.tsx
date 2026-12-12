import React from "react";
import { Composition } from "remotion";
import { FILM_FRAMES, Chat2MingguFilm } from "./Film";

export const Root: React.FC = () => (
  <Composition
    id="chat-2-minggu-belum-ketemu-FILM"
    component={Chat2MingguFilm}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={FILM_FRAMES}
  />
);
