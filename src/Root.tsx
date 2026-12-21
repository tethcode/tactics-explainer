import {Composition} from "remotion";
import {Tactics} from "./Tactics";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Tactics"
      component={Tactics}
      durationInFrames={1800}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};