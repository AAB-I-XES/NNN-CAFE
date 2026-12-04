import { RestaurantScreen } from "../features/restaurant/components/restaurant-screen";
import { getScreenMarkup } from "../features/restaurant/server/screen-markup";

export default async function ThankYouPage() {
  const markup = await getScreenMarkup("noodle_thank_you");
  return <RestaurantScreen markup={markup} />;
}
