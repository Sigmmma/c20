import {useCtx} from "../Ctx/Ctx";
import {createPageLink, PageId, pageIdToLogical, PageIndex} from "../../content/pages";
import {useLocalize} from "../Locale/Locale";

export const guideListTypes = ["featured", "newest"] as const;

export type GuideListProps = {
  type: typeof guideListTypes[number];
  limit?: number;
};

export default function GuideList(props: GuideListProps) {
  const ctx = useCtx();
  const {lang} = useLocalize();
  if (!ctx) return null;

  const {pageIndex} = ctx;
  const guides = props.type == "featured" ? findFeatured(pageIndex) : findNewest(pageIndex);
  const formatDate = (date: string) => new Date(date).toLocaleDateString(lang, {month: "long", year: "numeric", timeZone: "UTC"});

  return (
    <ul>
      {guides.slice(0, props.limit).map(pageId => {
        const gameId = `/${pageIdToLogical(pageId)[0]}`;
        const details = [pageIndex[gameId]?.title];
        if (props.type == "newest") details.push(formatDate(pageIndex[pageId].published!));
        return (
          <li>
            <a href={createPageLink(pageIndex, pageId)!.url}>{shortTitle(pageIndex[pageId].title)}</a>
            {" "}<small>{details.filter(Boolean).join(", ")}</small>
          </li>
        );
      })}
    </ul>
  );
};

//the game is always shown next to the title, so "H2 Cinematics" can just be "Cinematics"
function shortTitle(title: string) {
  const short = title.replace(/^(H\d|HR|Halo \d) ?(ODST )?/, "");
  return short.charAt(0).toUpperCase() + short.slice(1);
}

function findFeatured(pageIndex: PageIndex): PageId[] {
  return Object.keys(pageIndex).filter(id => pageIndex[id].featured).sort();
}

function findNewest(pageIndex: PageIndex): PageId[] {
  const isPartOfNewGuide = (pageId: PageId) => {
    //a guide split across child pages should only be listed once
    const {published} = pageIndex[pageId];
    return Object.keys(pageIndex).some(other => pageId.startsWith(`${other}/`) && pageIndex[other].published == published);
  };
  return Object.keys(pageIndex)
    .filter(id => pageIndex[id].published && !pageIndex[id].stub && !isPartOfNewGuide(id))
    .sort((a, b) => pageIndex[b].published!.localeCompare(pageIndex[a].published!) || a.localeCompare(b));
}
