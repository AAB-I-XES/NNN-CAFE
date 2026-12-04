import { HtmlScreen } from "../components/html-screen";
import { getScreenMarkup } from "../lib/screens";

export default async function CategoryPage() {
  const markup = await getScreenMarkup("noodle_category_list_open");
  return <HtmlScreen markup={markup} />;
}
