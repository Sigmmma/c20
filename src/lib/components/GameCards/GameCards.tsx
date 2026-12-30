import {useCtx} from "../Ctx/Ctx";
import {createPageLink, getDescendants, PageId, PageIndex} from "../../content/pages";
import {useLocalize} from "../Locale/Locale";

const localizations = {
  guides: {
    en: (n: number) => n == 1 ? "1 guide" : `${n} guides`,
  },
  noGuides: {
    en: "No guides yet",
  },
  tags: {
    en: (done: number, total: number) => `${done} of ${total} tag pages complete`,
  },
};

export type GameCardsProps = {
  games: string[];
};

export default function GameCards(props: GameCardsProps) {
  const ctx = useCtx();
  if (!ctx) return null;
  return (
    <ul className="game-cards">
      {props.games.map(game => <GameCard pageIndex={ctx.pageIndex} pageId={`/${game}`}/>)}
    </ul>
  );
};

function GameCard(props: {pageIndex: PageIndex, pageId: PageId}) {
  const {localize} = useLocalize(localizations);
  const {pageIndex, pageId} = props;
  const link = createPageLink(pageIndex, pageId);
  if (!link) throw new Error(`Game page does not exist: ${pageId}`);

  const {cover} = pageIndex[pageId];
  const guidesLink = createPageLink(pageIndex, `${pageId}/guides`);
  const tagsLink = createPageLink(pageIndex, `${pageId}/tags`);
  const guides = getDescendants(pageIndex, `${pageId}/guides`).filter(id => !pageIndex[id].stub);
  const tags = getDescendants(pageIndex, `${pageId}/tags`);
  const completeTags = tags.filter(id => !pageIndex[id].stub);

  return (
    <li className="game-card">
      {cover &&
        <img src={`${pageId}/${cover}`} alt="" loading="lazy"/>
      }
      <div>
        <a className="game-title" href={link.url}>{link.title}</a>
        <p>
          {guidesLink && guides.length > 0 ?
            <a href={guidesLink.url}>{localize("guides")(guides.length)}</a> :
            localize("noGuides")
          }
        </p>
        {tagsLink && tags.length > 0 &&
          <p><a href={tagsLink.url}>{localize("tags")(completeTags.length, tags.length)}</a></p>
        }
      </div>
    </li>
  );
}
