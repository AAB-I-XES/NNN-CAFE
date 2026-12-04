import { HtmlScreen } from "../components/html-screen";
import { getScreenMarkup } from "../lib/screens";

export default async function ThankYouPage() {
  const markup = await getScreenMarkup("noodle_thank_you");
  return <HtmlScreen markup={markup} />;
}
