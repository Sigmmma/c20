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
  //highlights the first page
  startHere?: boolean;
};

export default function ChildCards(props: ChildCardsProps) {
  const {localize} = useLocalize(localizations);
  const ctx = useCtx();
  if (!ctx) return null;

  const children = ctx.pageIndex[ctx.pageId].children;
  if (!children) return null;

  return (
    <ul className="child-cards" role="list">
      {children.map((childPageId, i) => {
        const child = ctx.pageIndex[childPageId];
        const isStart = props.startHere && i == 0;
        return (
          <li className={joinClasses(isStart && "start-here")}>
            <a className="card" href={formatUrlPath(childPageId)}>
              <Icon name={child.icon ?? "file-text"}/>
              <div>
                {isStart &&
                  <small>{localize("startHere")}</small>
                }
                <div className="card-title">{child.title}</div>
                {child.summary}
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
};
