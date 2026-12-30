import {useCtx} from "../Ctx/Ctx";
import {getDescendants, PageId, PageIndex} from "../../content/pages";
import {useLocalize} from "../Locale/Locale";

const localizations = {
  guides: {
    en: "Guides",
  },
  tags: {
    en: "Tags",
  },
  modTools: {
    en: "Mod tools",
  },
};

export type GameCardsProps = {
  games: string[];
};

//games with a `banner` in their metadata get a large card with quick links, and the rest get a small one
export default function GameCards(props: GameCardsProps) {
  const ctx = useCtx();
  if (!ctx) return null;
  const {pageIndex} = ctx;

  const pageIds = props.games.map(game => `/${game}`);
  const missing = pageIds.find(pageId => !pageIndex[pageId]);
  if (missing) throw new Error(`Game page does not exist: ${missing}`);

  return (
    <div className="game-cards">
      <ul className="large">
        {pageIds.filter(id => pageIndex[id].banner).map(id => <LargeCard pageIndex={pageIndex} pageId={id}/>)}
      </ul>
      <ul className="small">
        {pageIds.filter(id => !pageIndex[id].banner).map(id => <SmallCard pageIndex={pageIndex} pageId={id}/>)}
      </ul>
    </div>
  );
};

type CardProps = {
  pageIndex: PageIndex;
  pageId: PageId;
};

function LargeCard({pageIndex, pageId}: CardProps) {
  const {localize} = useLocalize(localizations);
  const {title, banner, children} = pageIndex[pageId];
  const hasContent = (id: PageId) => getDescendants(pageIndex, id).some(child => !pageIndex[child].stub);
  const modToolsId = children?.find(id => id.endsWith("-ek") || id.endsWith("/tools"));

  return (
    <li>
      <img src={`${pageId}/${banner}`} alt=""/>
      <a className="game-title" href={pageId}>{title}</a>
      <div className="game-links">
        {hasContent(`${pageId}/guides`) && <a href={`${pageId}/guides`}>{localize("guides")}</a>}
        {hasContent(`${pageId}/tags`) && <a href={`${pageId}/tags`}>{localize("tags")}</a>}
        {modToolsId && <a href={modToolsId}>{localize("modTools")}</a>}
      </div>
    </li>
  );
}

function SmallCard({pageIndex, pageId}: CardProps) {
  const {title, cover} = pageIndex[pageId];
  return (
    <li>
      <a href={pageId}>
        {cover ?
          <img src={`${pageId}/${cover}`} alt="" loading="lazy"/> :
          <span className="no-cover" aria-hidden="true"/>
        }
        <span className="game-title">{title}</span>
      </a>
    </li>
  );
}
