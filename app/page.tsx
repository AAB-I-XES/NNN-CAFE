import { RestaurantScreen } from "./features/restaurant/components/restaurant-screen";
import { getScreenMarkup } from "./features/restaurant/server/screen-markup";

export default async function HomePage() {
  const markup = await getScreenMarkup("noodle_landing_menu");
  return <RestaurantScreen markup={markup} isHomePage />;
}
