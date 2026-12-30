import {useCtx} from "../Ctx/Ctx";
import {PageId, pageIdToLogical, PageIndex} from "../../content/pages";
import {useLocalize} from "../Locale/Locale";

export const guideListTypes = ["featured", "newest"] as const;
export type GuideListType = (typeof guideListTypes)[number];

export type GuideListProps = {
  type: GuideListType;
  limit?: number;
};

export default function GuideList(props: GuideListProps) {
  const ctx = useCtx();
  const {lang} = useLocalize();
  if (!ctx) return null;

  const guideIds = props.type == "newest" ? findNewest(ctx.pageIndex) : findFeatured(ctx.pageIndex);

  return (
    <ul>
      {guideIds.slice(0, props.limit).map(guideId => {
        const guide = ctx.pageIndex[guideId];
        const game = ctx.pageIndex[`/${pageIdToLogical(guideId)[0]}`];
        return (
          <li>
            <a href={guideId}>{removeGamePrefix(guide.title)}</a>
            {" "}
            <small>
              {game.title}
              {props.type == "newest" && `, ${formatMonth(guide.published!, lang)}`}
            </small>
          </li>
        );
      })}
    </ul>
  );
};

function findFeatured(pageIndex: PageIndex): PageId[] {
  return Object.keys(pageIndex)
    .filter(pageId => pageIndex[pageId].featured)
    .sort();
}

function findNewest(pageIndex: PageIndex): PageId[] {
  return Object.keys(pageIndex)
    .filter(pageId => pageIndex[pageId].published && !isPartOfGuide(pageIndex, pageId))
    .sort()
    .sort((a, b) => pageIndex[b].published!.localeCompare(pageIndex[a].published!));
}

//guides can be split into child pages, but we only want to list them once
function isPartOfGuide(pageIndex: PageIndex, pageId: PageId): boolean {
  const {published} = pageIndex[pageId];
  return Object.keys(pageIndex).some(parentId =>
    pageId.startsWith(`${parentId}/`) && pageIndex[parentId].published == published
  );
}

//"H2 Cinematics" -> "Cinematics", since the game is shown next to it
function removeGamePrefix(title: string): string {
  const shortTitle = title.replace(/^(H\d|HR|Halo \d) (ODST )?/, "");
  return shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1);
}

function formatMonth(date: string, lang: string): string {
  return new Date(date).toLocaleDateString(lang, {month: "long", year: "numeric", timeZone: "UTC"});
}
