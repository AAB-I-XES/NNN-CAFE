import { HtmlScreen } from "./components/html-screen";
import { getScreenMarkup } from "./lib/screens";

export default async function HomePage() {
  const markup = await getScreenMarkup("noodle_landing_menu");
  return <HtmlScreen markup={markup} />;
}
