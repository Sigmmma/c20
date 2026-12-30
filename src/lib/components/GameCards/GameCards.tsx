import * as R from "ramda";
import {RenderContext, useCtx} from "../Ctx/Ctx";
import {getDescendants, PageId} from "../../content/pages";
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

export default function GameCards(props: GameCardsProps) {
  const ctx = useCtx();
  if (!ctx) return null;

  //only games with a banner image get a large card
  const gameIds = props.games.map(game => `/${game}`);
  const [large, small] = R.partition(gameId => !!ctx.pageIndex[gameId].banner, gameIds);

  return (
    <div className="game-cards">
      <ul className="large" role="list">
        {large.map(gameId =>
          <LargeCard ctx={ctx} gameId={gameId}/>
        )}
      </ul>
      <ul className="small" role="list">
        {small.map(gameId =>
          <SmallCard ctx={ctx} gameId={gameId}/>
        )}
      </ul>
    </div>
  );
};

type CardProps = {
  ctx: RenderContext;
  gameId: PageId;
};

function LargeCard(props: CardProps) {
  const {localize} = useLocalize(localizations);
  const {pageIndex} = props.ctx;
  const game = pageIndex[props.gameId];
  const modToolsId = getDescendants(pageIndex, props.gameId).find(pageId => pageId.endsWith(`${props.gameId}-ek`));

  return (
    <li className="card">
      <img src={`${props.gameId}/${game.banner}`} alt=""/>
      <a className="game-title" href={props.gameId}>{game.title}</a>
      <div className="game-links">
        <a href={`${props.gameId}/guides`}>{localize("guides")}</a>
        <a href={`${props.gameId}/tags`}>{localize("tags")}</a>
        {modToolsId &&
          <a href={modToolsId}>{localize("modTools")}</a>
        }
      </div>
    </li>
  );
}

function SmallCard(props: CardProps) {
  const game = props.ctx.pageIndex[props.gameId];
  const cover = game.cover ? `${props.gameId}/${game.cover}` : "/assets/librarian.png";

  return (
    <li>
      <a className="card" href={props.gameId}>
        <img src={cover} alt="" loading="lazy"/>
        <span className="game-title">{game.title}</span>
      </a>
    </li>
  );
}
