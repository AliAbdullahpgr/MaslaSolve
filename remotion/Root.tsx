import { Composition } from "remotion";
import { MASLASOLVE_MAX_FRAMES, MaslaSolveMaxDemo } from "./MaslaSolveMaxDemo";
import { MASLASOLVE_DEMO_FRAMES, MaslaSolveDemo } from "./MaslaSolveDemo";
import { TitleIntro } from "./TitleIntro";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TitleIntro"
        component={TitleIntro}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MaslaSolveDemo"
        component={MaslaSolveDemo}
        durationInFrames={MASLASOLVE_DEMO_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MaslaSolveMax"
        component={MaslaSolveMaxDemo}
        durationInFrames={MASLASOLVE_MAX_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
