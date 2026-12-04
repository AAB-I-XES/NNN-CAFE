import { HtmlScreen } from "../components/html-screen";
import { getScreenMarkup } from "../lib/screens";

export default async function CheckoutPage() {
  const markup = await getScreenMarkup("noodle_checkout_paywall");
  return <HtmlScreen markup={markup} />;
}
