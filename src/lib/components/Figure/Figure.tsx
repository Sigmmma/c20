import {ComponentChildren} from "preact";
import { useCtx } from "../Ctx/Ctx";

export type FigureProps = {
  src: string;
  //alternative to `src` which is shown instead when using the light theme
  srcLight?: string;
  inline?: boolean;
  alt?: string;
  children?: ComponentChildren;
};

type MediaProps = {
  src: string;
  alt?: string;
  className?: string;
};

function Media(props: MediaProps) {
  const ctx = useCtx();
  if (props.src.endsWith(".mp4")) {
    const poster = props.src.replace(".mp4", ".thumb_1.jpg");
    return (
      <video className={props.className} aria-label={props.alt} controls preload={ctx?.noThumbs ? "auto" : "none"} poster={ctx?.noThumbs ? undefined : poster}>
        <source src={props.src} type="video/mp4"/>
      </video>
    );
  }
  return (
    <a className={props.className} href={props.src} target="_blank">
      {/* lazy loading avoids downloading the image for the theme which isn't in use */}
      <img src={props.src} alt={props.alt ?? ""} loading={props.className ? "lazy" : undefined}/>
    </a>
  );
}

export default function Figure(props: FigureProps) {
  return (
    <figure className={props.inline ? "inline" : undefined}>
      {props.srcLight ? <>
        <Media src={props.src} alt={props.alt} className="dark-only"/>
        <Media src={props.srcLight} alt={props.alt} className="light-only"/>
      </> : (
        <Media src={props.src} alt={props.alt}/>
      )}
      {props.children &&
        <figcaption>{props.children}</figcaption>
      }
    </figure>
  );
};
