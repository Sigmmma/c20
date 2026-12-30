import {useCtx} from "../Ctx/Ctx";
import {formatUrlPath} from "../../content/pages";
import {useLocalize} from "../Locale/Locale";
import Icon from "../Icon/Icon";
import {joinClasses} from "../../utils/web";

const localizations = {
  startHere: {
    en: "Start here",
  },
};

export type ChildCardsProps = {
  //makes the first child page stand out as the one to read first
  startHere?: boolean;
};

export default function ChildCards(props: ChildCardsProps) {
  const {localize} = useLocalize(localizations);
  const ctx = useCtx();
  if (!ctx) return null;

  const children = ctx.pageIndex[ctx.pageId].children ?? [];
  return (
    <ul className="child-cards">
      {children.map((childPageId, i) => {
        const {title, summary, icon} = ctx.pageIndex[childPageId];
        const isStart = props.startHere && i == 0;
        return (
          <li className={joinClasses(isStart && "start-here")}>
            <a href={formatUrlPath(childPageId)}>
              <span className="card-icon"><Icon name={icon ?? "file-text"}/></span>
              <span className="card-text">
                {isStart && <span className="card-label">{localize("startHere")}</span>}
                <span className="card-title">{title}</span>
                {summary && <span className="card-summary">{summary}</span>}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
};
