import { RestaurantScreen } from "../features/restaurant/components/restaurant-screen";
import { getScreenMarkup } from "../features/restaurant/server/screen-markup";

export default async function CheckoutPage() {
  const markup = await getScreenMarkup("noodle_checkout_paywall");
  return <RestaurantScreen markup={markup} showOrderDock />;
}
